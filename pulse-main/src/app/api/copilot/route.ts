import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const body = await req.json();
  const { feature } = body;

  // Simulate AI delay
  await new Promise(resolve => setTimeout(resolve, 800));

  if (feature === 'signal_retiming') {
    return NextResponse.json({
      signals: [
        { id: "SIG-001", name: "Sarkhej-SG Junction", currentGreen: 90, recommended: 45, priority: "IMMEDIATE", reason: "AI detected heavy queueing on westbound approach." },
        { id: "SIG-002", name: "Shivranjani Cross", currentGreen: 120, recommended: 60, priority: "IMMEDIATE", reason: "Critical artery for ambulance access to Civil Hospital." },
        { id: "SIG-003", name: "Nehru Nagar Circle", currentGreen: 75, recommended: 75, priority: "MONITOR", reason: "Flow remains stable at current capacity." },
        { id: "SIG-004", name: "Prahladnagar Rd Signal", currentGreen: 90, recommended: 120, priority: "NEXT_CYCLE", reason: "Diverted traffic will increase load here in 5 min." }
      ]
    });
  }

  if (feature === 'diversion_routes') {
    return NextResponse.json({
      recommended_route_id: "A",
      summary: "SG Highway blocked. Diversion through Sarkhej Road recommended to avoid 15min delay.",
      routes: [
        { id: "A", name: "Via Sarkhej Road", via: ["Sarkhej Rd", "100 Ft Road", "SP Ring Road"], extraMinutes: 8, distanceKm: 4.2, trafficLoad: "Low", recommended: true, reason: "Fastest route with lowest junction congestion." },
        { id: "B", name: "Via Nehru Nagar", via: ["Nehru Nagar", "CG Road", "Mithakhali"], extraMinutes: 14, distanceKm: 5.8, trafficLoad: "Medium", recommended: false, reason: "Moderate traffic at CG Road interchange." },
        { id: "C", name: "Via Makarba Rd", via: ["Makarba Rd", "Iscon-Ambli Rd"], extraMinutes: 19, distanceKm: 7.1, trafficLoad: "High", recommended: false, reason: "Heavy merging traffic from SP Ring Road." }
      ]
    });
  }

  if (feature === 'alert_drafts') {
    return NextResponse.json({
      drafts: {
        whatsapp: "TRAFFIC ALERT: Major accident on SG Highway near Vastrapur Lake. Road BLOCKED. Use Sarkhej Rd diversion. Est. clearance 45 min. -Ahmedabad Traffic Police",
        vms: "ACCIDENT AHEAD | SG HWY BLOCKED | USE SARKHEJ RD | 45 MIN CLEARANCE",
        radio: "This is a traffic update for Ahmedabad. A multi-vehicle collision has occurred on the SG Highway near Vastrapur Lake. Southbound lanes are currently blocked. Motorists are advised to divert via Sarkhej Road. Emergency units are on scene. Expect 45 minute delays."
      }
    });
  }

  if (feature === 'ai_chat') {
    // Simple mock chat logic
    const lastMsg = body.messages[body.messages.length - 1].content.toLowerCase();
    let reply = "I am analyzing the real-time vision data from the SG Highway corridor. How can I assist you with the coordination?";
    
    if (lastMsg.includes('lane 2')) reply = "Lane 2 is currently being cleared of debris. It is NOT safe to open yet. Expected safety clearance in 15 minutes.";
    if (lastMsg.includes('clearance')) reply = "Estimated time to full clearance is 45 minutes. Recovery vehicles are 2km away.";
    if (lastMsg.includes('more units')) reply = "Current deployment is sufficient. 2 Ambulances are on site and 1 Fire Engine is standing by at Sarkhej Junction.";

    return NextResponse.json({ reply });
  }

  return NextResponse.json({ error: 'Feature not supported' }, { status: 400 });
}
