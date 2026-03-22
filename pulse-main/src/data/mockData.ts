export interface Incident {
  id: string;
  type: 'accident' | 'congestion' | 'roadwork' | 'signal_failure' | 'waterlogging';
  title: string;
  location: string;
  lat: number;
  lng: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'active' | 'responding' | 'resolved';
  time: string;
  description: string;
  units: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
}

export interface RouteOption {
  id: string;
  name: string;
  from: string;
  to: string;
  eta: string;
  distance: string;
  congestion: 'low' | 'medium' | 'high';
  coords: [number, number][];
}

export interface StatData {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: string;
}

export const incidents: Incident[] = [
  {
    id: 'INC-001',
    type: 'accident',
    title: 'Multi-vehicle collision',
    location: 'SG Highway, near Iscon Cross Roads',
    lat: 23.0300,
    lng: 72.5100,
    severity: 'critical',
    status: 'active',
    time: '2 min ago',
    description: '3-vehicle pile-up blocking 2 lanes. Ambulance dispatched.',
    units: 4,
  },
  {
    id: 'INC-002',
    type: 'congestion',
    title: 'Heavy traffic jam',
    location: 'Ashram Road, near Income Tax Circle',
    lat: 23.0225,
    lng: 72.5714,
    severity: 'high',
    status: 'active',
    time: '8 min ago',
    description: 'Severe congestion due to waterlogging. 3 km queue.',
    units: 2,
  },
  {
    id: 'INC-003',
    type: 'signal_failure',
    title: 'Traffic signal malfunction',
    location: 'CG Road, near Swastik Cross Roads',
    lat: 23.0350,
    lng: 72.5600,
    severity: 'high',
    status: 'responding',
    time: '15 min ago',
    description: 'Signal not functioning at major intersection. Manual control needed.',
    units: 2,
  },
  {
    id: 'INC-004',
    type: 'waterlogging',
    title: 'Road waterlogged',
    location: 'Relief Road, near Kalupur Station',
    lat: 23.0200,
    lng: 72.6000,
    severity: 'medium',
    status: 'active',
    time: '22 min ago',
    description: 'Water level 1.5 ft. Slow-moving traffic.',
    units: 1,
  },
  {
    id: 'INC-005',
    type: 'roadwork',
    title: 'Road maintenance work',
    location: 'Sarkhej-Gandhinagar Highway',
    lat: 23.0500,
    lng: 72.5300,
    severity: 'low',
    status: 'active',
    time: '45 min ago',
    description: 'Metro construction. One lane closed until 10 PM.',
    units: 1,
  },
  {
    id: 'INC-006',
    type: 'accident',
    title: 'Two-wheeler skid',
    location: 'Nehru Bridge, Riverfront',
    lat: 23.0275,
    lng: 72.5800,
    severity: 'medium',
    status: 'responding',
    time: '30 min ago',
    description: 'Single two-wheeler accident. Minor injuries reported.',
    units: 2,
  },
  {
    id: 'INC-007',
    type: 'congestion',
    title: 'Event-related congestion',
    location: 'Sabarmati Riverfront, near Event Ground',
    lat: 23.0400,
    lng: 72.5750,
    severity: 'medium',
    status: 'active',
    time: '1 hr ago',
    description: 'Cultural event causing parking overflow onto roads.',
    units: 1,
  },
  {
    id: 'INC-008',
    type: 'signal_failure',
    title: 'Power outage — signals down',
    location: 'Maninagar Cross Roads',
    lat: 23.0050,
    lng: 72.6100,
    severity: 'high',
    status: 'active',
    time: '5 min ago',
    description: 'Area-wide power outage affecting 4 traffic signals.',
    units: 3,
  },
];

export const routeOptions: RouteOption[] = [
  {
    id: 'route-1',
    name: 'SG Highway Diversion',
    from: 'Iscon Cross Roads',
    to: 'Bopal Circle',
    eta: '18 min',
    distance: '7.2 km',
    congestion: 'low',
    coords: [
      [23.0300, 72.5100],
      [23.0280, 72.5050],
      [23.0200, 72.4950],
      [23.0150, 72.4900],
    ],
  },
  {
    id: 'route-2',
    name: 'Ashram Road Alt via Riverfront',
    from: 'Income Tax Circle',
    to: 'Sabarmati Ashram',
    eta: '22 min',
    distance: '5.8 km',
    congestion: 'medium',
    coords: [
      [23.0225, 72.5714],
      [23.0250, 72.5750],
      [23.0350, 72.5780],
      [23.0500, 72.5800],
    ],
  },
  {
    id: 'route-3',
    name: 'CG Road Bypass',
    from: 'Swastik Cross Roads',
    to: 'Navrangpura',
    eta: '12 min',
    distance: '3.5 km',
    congestion: 'low',
    coords: [
      [23.0350, 72.5600],
      [23.0370, 72.5550],
      [23.0380, 72.5500],
      [23.0400, 72.5450],
    ],
  },
];

export const stats: StatData[] = [
  { label: 'Active Incidents', value: '8', change: '+3', trend: 'up', icon: 'AlertTriangle' },
  { label: 'Avg Response', value: '4.2m', change: '-0.8m', trend: 'down', icon: 'Clock' },
  { label: 'Units Deployed', value: '16', change: '+5', trend: 'up', icon: 'Car' },
  { label: 'AI Accuracy', value: '94.7%', change: '+2.1%', trend: 'up', icon: 'Brain' },
];

export const initialChatMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'ai',
    content: 'Good afternoon, Officer. I\'ve analyzed the uploaded CCTV feeds and identified 8 incidents across Ahmedabad. The most critical is a multi-vehicle collision on SG Highway.',
    timestamp: '15:45',
  },
  {
    id: 'msg-2',
    role: 'ai',
    content: 'I recommend immediate deployment of 2 additional units to SG Highway and activating the diversion route via Bopal Circle to reduce congestion buildup.',
    timestamp: '15:46',
  },
];

export const hourlyData = [
  { hour: '6AM', incidents: 2 },
  { hour: '7AM', incidents: 5 },
  { hour: '8AM', incidents: 12 },
  { hour: '9AM', incidents: 18 },
  { hour: '10AM', incidents: 14 },
  { hour: '11AM', incidents: 9 },
  { hour: '12PM', incidents: 11 },
  { hour: '1PM', incidents: 15 },
  { hour: '2PM', incidents: 13 },
  { hour: '3PM', incidents: 16 },
  { hour: '4PM', incidents: 20 },
];

export const zoneData = [
  { name: 'West Zone', value: 35, color: '#1a6bff' },
  { name: 'East Zone', value: 25, color: '#8b5cf6' },
  { name: 'North Zone', value: 20, color: '#00c97d' },
  { name: 'South Zone', value: 15, color: '#ffaa00' },
  { name: 'Central', value: 5, color: '#ff4444' },
];

export const aiResponses = [
  "Based on current traffic patterns, I recommend redirecting southbound SG Highway traffic through the Science City corridor. Estimated time savings: 12 minutes.",
  "Alert: CCTV Camera #47 at Maninagar Cross Roads has detected unusual vehicle stop patterns. Possible new incident forming. Confidence: 87%.",
  "Weather update impact: Light rain predicted in next 30 minutes for West Ahmedabad. Historical data suggests 23% increase in incident probability. Recommend pre-positioning 2 units.",
  "Route optimization complete: All 3 suggested diversions are now active. Estimated city-wide congestion reduction: 18%. Live monitoring engaged.",
  "Incident INC-006 status update: Two-wheeler accident on Nehru Bridge has been cleared. Traffic flow resuming normally. Response time: 8.3 minutes.",
];
