'use client';

const INCIDENT_CONTEXT = {
  severity: "CRITICAL",
  type: "Multi-vehicle",
  lanes_blocked: "2 / 4",
  estimated_clearance_minutes: "45 min",
  emergency_services: "2 Ambulances"
};

export function StatCards() {
  const cards = [
    { label: "SEVERITY", value: INCIDENT_CONTEXT.severity, color: "text-red-500" },
    { label: "TYPE", value: INCIDENT_CONTEXT.type, color: "text-white" },
    { label: "LANES BLOCKED", value: INCIDENT_CONTEXT.lanes_blocked, color: "text-orange-400" },
    { label: "EST. CLEARANCE", value: INCIDENT_CONTEXT.estimated_clearance_minutes, color: "text-orange-400" },
    { label: "EMERGENCY", value: INCIDENT_CONTEXT.emergency_services, color: "text-green-400" },
  ];

  return (
    <div className="flex gap-3 px-4 py-2 bg-gray-900/90 w-full shrink-0 z-30">
      {cards.map((card, i) => (
        <div 
          key={i} 
          className="flex-1 bg-gray-800/80 rounded-xl p-3 border border-gray-700/50 backdrop-blur-sm"
        >
          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wide mb-1">
            {card.label}
          </div>
          <div className={`text-[20px] font-bold ${card.color}`}>
            {card.value}
          </div>
        </div>
      ))}
    </div>
  );
}
