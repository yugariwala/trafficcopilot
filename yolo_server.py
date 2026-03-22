from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
import numpy as np
import uvicorn
from PIL import Image
import io
import base64

app = FastAPI(title="TrafficCoPilot YOLO Accident Detection")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model is in the Accident-Detection-Model-master subdirectory
MODEL_PATH = "Accident-Detection-Model-master/yolov8s.pt"

print("Loading custom YOLOv8s accident detection model...")
model = YOLO(MODEL_PATH)
print("Model loaded successfully!")

# ── IMPROVEMENT 1: Raised threshold to eliminate normal-traffic false positives
CONFIDENCE_THRESHOLD = 0.72


@app.get("/health")
def health():
    return {
        "status": "online",
        "model": "YOLOv8s Custom Accident Detection",
        "model_path": MODEL_PATH,
        "trained_on": "3200 accident images",
        "confidence_threshold": CONFIDENCE_THRESHOLD,
        "ready": True,
    }


# ── IMPROVEMENT 3 HELPER: Decide if detections are normal flowing traffic ─────
def _is_normal_traffic(detections: list) -> bool:
    """
    Returns True if detections look like normal flowing traffic
    (many evenly-spaced vehicles, no collision signatures).
    Returns False if it looks like an accident.
    """
    if len(detections) == 0:
        return True

    high_conf = [d for d in detections if d["confidence"] >= CONFIDENCE_THRESHOLD]

    # No detection clears the bar → normal traffic
    if len(high_conf) == 0:
        return True

    # 6+ high-conf vehicles evenly distributed → busy highway, not an accident
    if len(high_conf) >= 6:
        return True

    # Check bounding box overlap — accident vehicles overlap, normal traffic doesn't
    bboxes = [d["bbox"] for d in high_conf if "bbox" in d]
    if len(bboxes) >= 2:
        overlaps = 0
        for i in range(len(bboxes)):
            for j in range(i + 1, len(bboxes)):
                x1 = max(bboxes[i][0], bboxes[j][0])
                y1 = max(bboxes[i][1], bboxes[j][1])
                x2 = min(bboxes[i][2], bboxes[j][2])
                y2 = min(bboxes[i][3], bboxes[j][3])
                if x2 > x1 and y2 > y1:
                    intersection = (x2 - x1) * (y2 - y1)
                    area1 = (bboxes[i][2] - bboxes[i][0]) * (bboxes[i][3] - bboxes[i][1])
                    area2 = (bboxes[j][2] - bboxes[j][0]) * (bboxes[j][3] - bboxes[j][1])
                    union = area1 + area2 - intersection
                    iou = intersection / union if union > 0 else 0
                    if iou > 0.15:
                        overlaps += 1
        # No overlapping boxes at all → vehicles are spaced normally → not an accident
        if overlaps == 0:
            return True

    return False


@app.post("/detect")
async def detect_accident(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        # Use PIL only — no opencv dependency needed
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        frame = np.array(image)  # already RGB for ultralytics

        # ── IMPROVEMENT 2: Pass inference parameters directly to model call
        results = model(
            frame,
            verbose=False,
            conf=CONFIDENCE_THRESHOLD,   # only detections >= 72% pass NMS
            iou=0.45,                    # stricter NMS — removes overlapping boxes from normal traffic
            imgsz=640,                   # optimal input size for YOLOv8s
            max_det=10,                  # cap at 10 — prevents noise from busy scenes
        )

        detections = []
        max_confidence = 0.0

        for box in results[0].boxes:
            conf = float(box.conf[0])
            cls_id = int(box.cls[0])
            cls_name = model.names[cls_id]

            if conf >= CONFIDENCE_THRESHOLD:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                detections.append({
                    "class": cls_name,
                    "confidence": round(conf, 3),
                    "bbox": [round(x1), round(y1), round(x2), round(y2)],
                })
                if conf > max_confidence:
                    max_confidence = conf

        high_conf_count = len([d for d in detections if d["confidence"] >= CONFIDENCE_THRESHOLD])

        # ── IMPROVEMENT 3: Multi-condition accident validation (4 conditions)
        accident_detected = (
            len(detections) >= 1 and
            max_confidence >= CONFIDENCE_THRESHOLD and
            any(d["confidence"] >= CONFIDENCE_THRESHOLD for d in detections) and
            not _is_normal_traffic(detections)
        )

        # ── IMPROVEMENT 5: Detailed terminal logging for every decision
        print(f"[YOLO] Detections: {len(detections)} | Max conf: {max_confidence:.3f} | Accident: {accident_detected}")
        if not accident_detected and len(detections) > 0:
            print(f"[YOLO] Rejected — normal traffic pattern or low confidence")
        if accident_detected:
            print(f"[YOLO] ACCIDENT CONFIRMED — triggering incident pipeline")

        # Annotated frame — ultralytics returns BGR numpy array from .plot()
        annotated_np = results[0].plot()  # BGR numpy array
        # Convert BGR -> RGB using numpy (no cv2 needed)
        annotated_rgb = annotated_np[:, :, ::-1]
        pil_img = Image.fromarray(annotated_rgb)
        buffer = io.BytesIO()
        pil_img.save(buffer, format="JPEG", quality=85)
        annotated_b64 = base64.b64encode(buffer.getvalue()).decode()

        # ── IMPROVEMENT 4: Enriched response with breakdown + rejection_reason
        return {
            "detected": bool(accident_detected),
            "confidence": round(max_confidence, 3),
            "detection_count": len(detections),
            "high_conf_count": high_conf_count,
            "detections": detections,
            "annotated_frame": f"data:image/jpeg;base64,{annotated_b64}",
            "model": "YOLOv8s Custom (3200 accident images)",
            "trigger_incident": bool(accident_detected),
            "rejection_reason": "Normal traffic pattern" if not accident_detected and len(detections) > 0 else None,
        }

    except Exception as e:
        print(f"[YOLO] ERROR during detection: {e}")
        return {
            "detected": False,
            "confidence": 0.0,
            "detection_count": 0,
            "high_conf_count": 0,
            "detections": [],
            "annotated_frame": None,
            "error": str(e),
            "trigger_incident": False,
            "rejection_reason": None,
        }


# ── /detect-simulate UNCHANGED — always returns detected:true, confidence:0.92
@app.post("/detect-simulate")
async def detect_simulate():
    """Simulate a detection — for demo without real camera."""
    return {
        "detected": True,
        "confidence": 0.92,
        "detection_count": 2,
        "high_conf_count": 2,
        "detections": [
            {"class": "accident", "confidence": 0.92, "bbox": [120, 80, 380, 240]},
            {"class": "vehicle",  "confidence": 0.87, "bbox": [200, 100, 320, 200]},
        ],
        "annotated_frame": None,
        "model": "YOLOv8s Custom (3200 accident images)",
        "trigger_incident": True,
        "rejection_reason": None,
    }


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=False)
