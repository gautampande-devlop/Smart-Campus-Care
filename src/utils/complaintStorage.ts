import { Complaint, ComplaintCategory } from '../types';

const STORAGE_KEY = 'iu_campus_complaints_v1';

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'IU-2024-1042',
    complaintId: 'IU-2024-1042',
    userId: 'demo-student-iu2022cse045',
    title: 'Ceiling Fan bearing making loud screeching noise in study room',
    category: 'Fan',
    location: 'Hostel Block-B, Room 312',
    description: 'The ceiling fan speed regulator works but the motor vibrates excessively and makes high-pitched noise.',
    status: 'In Progress',
    createdAt: 'Yesterday, 09:30 AM',
    updatedAt: 'Today, 09:15 AM',
    priority: 'High',
    assignedTo: 'Estates & Electrical Unit (Mr. Ramesh Patel)',
    remarks: 'Replacement motor capacitor and bearing requested from central store. Dispatched for repair today.',
    studentName: 'Aarav Sharma',
    studentRollNo: 'IU2022CSE045',
  },
  {
    id: 'IU-2024-1033',
    complaintId: 'IU-2024-1033',
    userId: 'demo-student-iu2022cse045',
    title: 'Tube light flickering continuously near reading table',
    category: 'Light',
    location: 'Hostel Block-B, Room 312',
    description: 'The fluorescent tube light is blinking rapidly and causing eye strain during night study hours.',
    status: 'Pending',
    createdAt: 'Today, 08:15 AM',
    updatedAt: 'Today, 08:15 AM',
    priority: 'Medium',
    assignedTo: 'Central Care Desk (Routing)',
    remarks: 'Ticket acknowledged by hostel caretaker. Electrician visit scheduled.',
    studentName: 'Aarav Sharma',
    studentRollNo: 'IU2022CSE045',
  },
  {
    id: 'IU-2024-0988',
    complaintId: 'IU-2024-0988',
    userId: 'demo-student-iu2022cse045',
    title: 'Intermittent Wi-Fi disconnects and high packet loss',
    category: 'Wi-Fi',
    location: 'Computer Lab 3, 2nd Floor Engineering Block',
    description: 'Students working on cloud computing practicals experiencing frequent disconnection from IU-Secure Wi-Fi.',
    status: 'Resolved',
    createdAt: '3 days ago',
    updatedAt: '2 days ago',
    priority: 'Medium',
    assignedTo: 'IU IT Network Team',
    remarks: 'Access point rebooted, DHCP leases renewed, and 5GHz band channel reallocated.',
    studentName: 'Aarav Sharma',
    studentRollNo: 'IU2022CSE045',
  },
  {
    id: 'IU-2024-1011',
    complaintId: 'IU-2024-1011',
    userId: 'demo-student-iu2022cse045',
    title: 'Water cooler tap dripping continuously on ground floor',
    category: 'Water',
    location: 'Hostel Block-B, Ground Floor Lobby',
    description: 'Clean drinking water is continuously leaking from the dispenser tap onto the floor.',
    status: 'Resolved',
    createdAt: '1 week ago',
    updatedAt: '6 days ago',
    priority: 'Low',
    assignedTo: 'Campus Maintenance Desk',
    remarks: 'Washer and spring valve replaced. Inspected and verified by hostel supervisor.',
    studentName: 'Aarav Sharma',
    studentRollNo: 'IU2022CSE045',
  },
  {
    id: 'IU-2024-0975',
    complaintId: 'IU-2024-0975',
    userId: 'demo-student-iu2022cse045',
    title: 'Study chair armrest broken and wobbly',
    category: 'Furniture',
    location: 'Hostel Block-B, Room 312',
    description: 'The wooden armrest joint has separated and needs screw fastening or chair replacement.',
    status: 'Resolved',
    createdAt: '2 weeks ago',
    updatedAt: '1 week ago',
    priority: 'Low',
    assignedTo: 'Carpentry & Maintenance Depot',
    remarks: 'Repaired with reinforced bracket by campus carpenter.',
    studentName: 'Aarav Sharma',
    studentRollNo: 'IU2022CSE045',
  },
];

export const COMPLAINT_CATEGORIES: {
  value: ComplaintCategory;
  label: string;
  description: string;
  iconName: string;
}[] = [
  {
    value: 'Electricity',
    label: 'Electricity',
    description: 'Power cuts, MCB trips, switchboards, socket issues, voltage',
    iconName: 'Zap',
  },
  {
    value: 'Fan',
    label: 'Fan',
    description: 'Ceiling fans, exhaust fans, regulator speed, bearing noise',
    iconName: 'Wind',
  },
  {
    value: 'Light',
    label: 'Light',
    description: 'Tube lights, LED bulbs, study lamp points, fixture repairs',
    iconName: 'Lightbulb',
  },
  {
    value: 'Water',
    label: 'Water',
    description: 'Drinking water coolers, bathroom taps, geysers, pipeline leaks',
    iconName: 'Droplets',
  },
  {
    value: 'Wi-Fi',
    label: 'Wi-Fi',
    description: 'Campus internet, hostel Wi-Fi router, signal drop, portal login',
    iconName: 'Wifi',
  },
  {
    value: 'Cleaning',
    label: 'Cleaning',
    description: 'Corridor sanitation, dustbins, bathroom cleaning, floor mopping',
    iconName: 'Sparkles',
  },
  {
    value: 'Room',
    label: 'Room',
    description: 'Door locks, window mesh, latches, wall dampness, paint peeling',
    iconName: 'Home',
  },
  {
    value: 'Furniture',
    label: 'Furniture',
    description: 'Study tables, chairs, beds, almirah keys, wardrobes',
    iconName: 'Armchair',
  },
  {
    value: 'Other',
    label: 'Other',
    description: 'General campus inquiry, sports facility, or unspecified grievance',
    iconName: 'HelpCircle',
  },
];

export function getStoredComplaints(): Complaint[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_COMPLAINTS));
      return INITIAL_COMPLAINTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_COMPLAINTS;
  } catch (e) {
    console.error('Failed to parse complaints from localStorage', e);
    return INITIAL_COMPLAINTS;
  }
}

export function setStoredComplaints(complaints: Complaint[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
    window.dispatchEvent(new CustomEvent('iu_complaints_updated', { detail: complaints }));
  } catch (e) {
    console.error('Failed to write complaints to localStorage', e);
  }
}

export function getComplaintById(id: string): Complaint | undefined {
  const complaints = getStoredComplaints();
  return complaints.find((c) => c.id.toLowerCase() === id.toLowerCase());
}

export function saveComplaint(complaint: Complaint): Complaint[] {
  const current = getStoredComplaints();
  const normalized: Complaint = {
    ...complaint,
    complaintId: complaint.complaintId || complaint.id,
    updatedAt: complaint.updatedAt || complaint.createdAt,
  };
  const updated = [normalized, ...current.filter((c) => c.id !== normalized.id)];
  setStoredComplaints(updated);
  return updated;
}

export function updateComplaintInStorage(
  complaintId: string,
  updates: Partial<Pick<Complaint, 'status' | 'assignedTo' | 'remarks' | 'updatedAt' | 'priority'>>
): Complaint[] {
  const current = getStoredComplaints();
  const timestamp = new Date().toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const updated = current.map((item) => {
    if (item.id === complaintId || item.complaintId === complaintId) {
      return {
        ...item,
        ...updates,
        updatedAt: updates.updatedAt || timestamp,
      };
    }
    return item;
  });

  setStoredComplaints(updated);
  return updated;
}

