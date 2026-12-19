export type LoginRole = 'student' | 'admin' | null;

export type PageView =
  | 'home'
  | 'student-login'
  | 'student-dashboard'
  | 'admin-dashboard'
  | 'new-complaint'
  | 'my-complaints'
  | 'complaint-details';

export type ComplaintCategory = 
  | 'Electricity'
  | 'Fan'
  | 'Light'
  | 'Water'
  | 'Wi-Fi'
  | 'Cleaning'
  | 'Room'
  | 'Furniture'
  | 'Other'
  | 'Hostel'
  | 'Infrastructure'
  | 'Lab & IT'
  | 'Academic'
  | 'Mess';

export interface StudentUser {
  uid?: string;
  role?: 'student' | 'admin';
  name: string;
  email: string;
  enrollmentNo: string;
  department: string;
  semester: string;
  hostelBlock: string;
  roomNo: string;
  phone?: string;
}

export interface AdminUser {
  uid?: string;
  role: 'admin';
  name: string;
  email: string;
  staffId: string;
  department: string;
}

export interface Complaint {
  id: string;
  complaintId?: string;
  userId?: string;
  title: string;
  category: ComplaintCategory;
  location: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  createdAt: string;
  updatedAt?: string;
  priority: 'Low' | 'Medium' | 'High';
  assignedTo?: string;
  remarks?: string;
  studentName?: string;
  studentRollNo?: string;
}

export interface PortalCategory {
  id: string;
  title: string;
  description: string;
  iconName: string;
}
