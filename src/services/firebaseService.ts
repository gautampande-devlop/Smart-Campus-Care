import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import { AdminUser, Complaint, StudentUser } from '../types';
import {
  getStoredComplaints,
  INITIAL_COMPLAINTS,
  saveComplaint,
  setStoredComplaints,
  updateComplaintInStorage,
} from '../utils/complaintStorage';

const USERS_COLLECTION = 'Users';
const COMPLAINTS_COLLECTION = 'Complaints';

function formatTimestamp(value: unknown): string {
  if (!value) {
    return new Date().toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (typeof value === 'string') return value;
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    const secs = (value as { seconds: number }).seconds;
    return new Date(secs * 1000).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return String(value);
}

function mapDocToComplaint(docId: string, data: Record<string, unknown>): Complaint {
  const complaintId = String(data.complaintId || docId);
  return {
    id: complaintId,
    complaintId,
    userId: String(data.userId || ''),
    title: String(data.title || ''),
    category: (data.category as Complaint['category']) || 'Other',
    location: String(data.location || ''),
    description: String(data.description || ''),
    status: (data.status as Complaint['status']) || 'Pending',
    createdAt: formatTimestamp(data.createdAtDisplay || data.createdAt),
    updatedAt: formatTimestamp(data.updatedAtDisplay || data.updatedAt || data.createdAt),
    priority: (data.priority as Complaint['priority']) || 'Medium',
    assignedTo: data.assignedTo ? String(data.assignedTo) : 'Central Care Desk (Routing)',
    remarks: data.remarks ? String(data.remarks) : '',
    studentName: data.studentName ? String(data.studentName) : 'IU Student',
    studentRollNo: data.studentRollNo ? String(data.studentRollNo) : '',
  };
}

export async function registerStudentAccount(
  email: string,
  password: string,
  profile: Omit<StudentUser, 'uid' | 'role' | 'email'>
): Promise<StudentUser> {
  const cleanEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && auth && db) {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    const uid = cred.user.uid;
    const studentDoc: StudentUser & { createdAt: unknown; updatedAt: unknown } = {
      uid,
      role: 'student',
      name: profile.name.trim(),
      email: cleanEmail,
      enrollmentNo: profile.enrollmentNo.trim().toUpperCase(),
      department: profile.department.trim(),
      semester: profile.semester.trim(),
      hostelBlock: profile.hostelBlock.trim(),
      roomNo: profile.roomNo.trim(),
      phone: profile.phone?.trim() || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, USERS_COLLECTION, uid), studentDoc);
    return {
      uid,
      role: 'student',
      name: studentDoc.name,
      email: studentDoc.email,
      enrollmentNo: studentDoc.enrollmentNo,
      department: studentDoc.department,
      semester: studentDoc.semester,
      hostelBlock: studentDoc.hostelBlock,
      roomNo: studentDoc.roomNo,
      phone: studentDoc.phone,
    };
  }

  // Fallback local session when Firebase keys are not yet configured
  return {
    uid: `local-${cleanEmail}`,
    role: 'student',
    name: profile.name.trim(),
    email: cleanEmail,
    enrollmentNo: profile.enrollmentNo.trim().toUpperCase(),
    department: profile.department.trim(),
    semester: profile.semester.trim(),
    hostelBlock: profile.hostelBlock.trim(),
    roomNo: profile.roomNo.trim(),
    phone: profile.phone?.trim() || '+91 98765 43210',
  };
}

export async function loginStudentAccount(email: string, password: string): Promise<StudentUser> {
  const cleanEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && auth && db) {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    const uid = cred.user.uid;
    const userRef = doc(db, USERS_COLLECTION, uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      return {
        uid,
        role: (data.role as 'student' | 'admin') || 'student',
        name: String(data.name || cleanEmail.split('@')[0]),
        email: String(data.email || cleanEmail),
        enrollmentNo: String(data.enrollmentNo || 'IU2023CSE042'),
        department: String(data.department || 'Computer Science & Engineering'),
        semester: String(data.semester || 'Semester 4'),
        hostelBlock: String(data.hostelBlock || 'Hostel Block-B'),
        roomNo: String(data.roomNo || 'Room 312'),
        phone: data.phone ? String(data.phone) : '+91 98765 43210',
      };
    }

    const derivedName =
      cleanEmail
        .split('@')[0]
        .split(/[._]/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ') || 'IU Student';

    const newProfile: StudentUser = {
      uid,
      role: 'student',
      name: derivedName,
      email: cleanEmail,
      enrollmentNo: 'IU2023CSE042',
      department: 'Computer Science & Engineering',
      semester: 'Semester 4',
      hostelBlock: 'Hostel Block-B',
      roomNo: 'Room 312',
      phone: '+91 98765 43210',
    };
    await setDoc(userRef, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newProfile;
  }

  // Fallback local session
  const localPart = cleanEmail.split('@')[0];
  const studentName =
    localPart
      .split(/[._]/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') || 'Aarav Patel';

  return {
    uid: 'demo-student-iu2022cse045',
    role: 'student',
    name: studentName,
    email: cleanEmail,
    enrollmentNo: 'IU2023CSE042',
    department: 'Computer Science & Engineering',
    semester: 'Semester 4',
    hostelBlock: 'Hostel Block-B',
    roomNo: 'Room 312',
    phone: '+91 98765 43210',
  };
}

export async function loginAdminAccount(emailOrId: string, password: string): Promise<AdminUser> {
  const cleanInput = emailOrId.trim();
  const isEmail = cleanInput.includes('@');

  if (isFirebaseConfigured && auth && db && isEmail) {
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanInput.toLowerCase(), password);
      const uid = cred.user.uid;
      const snap = await getDoc(doc(db, USERS_COLLECTION, uid));
      if (snap.exists()) {
        const data = snap.data();
        return {
          uid,
          role: 'admin',
          name: String(data.name || 'Campus Maintenance Warden'),
          email: String(data.email || cleanInput),
          staffId: String(data.staffId || 'IU-STAFF-01'),
          department: String(data.department || 'Estates & Campus Care'),
        };
      }
      const adminDoc: AdminUser = {
        uid,
        role: 'admin',
        name: 'Campus Maintenance Officer',
        email: cleanInput.toLowerCase(),
        staffId: 'IU-ADMIN-01',
        department: 'Estates & Campus Care Office',
      };
      await setDoc(doc(db, USERS_COLLECTION, uid), {
        ...adminDoc,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return adminDoc;
    } catch (error) {
      // Allow demo admin login fallback if user uses demo credentials on an unseeded project
      if (cleanInput.toLowerCase() !== 'admin@indrashiluniversity.edu.in') {
        throw error;
      }
    }
  }

  return {
    uid: 'demo-admin-iu',
    role: 'admin',
    name: 'Dr. Vikram Desai (Chief Warden)',
    email: isEmail ? cleanInput : 'admin@indrashiluniversity.edu.in',
    staffId: isEmail ? 'IU-ADMIN-01' : cleanInput.toUpperCase(),
    department: 'Estates & Campus Maintenance Cell',
  };
}

export async function updateStudentProfileRecord(uid: string | undefined, updates: Partial<StudentUser>) {
  if (isFirebaseConfigured && db && uid && !uid.startsWith('demo-') && !uid.startsWith('local-')) {
    await updateDoc(doc(db, USERS_COLLECTION, uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }
}

export async function logoutFirebaseUser(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}

export function listenToAuthSession(callback: (user: User | null) => void): () => void {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, callback);
  }
  return () => {};
}

export async function createComplaintRecord(complaint: Complaint, userId?: string): Promise<Complaint> {
  const complaintId = complaint.complaintId || complaint.id;
  const nowDisplay = new Date().toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const fullComplaint: Complaint = {
    ...complaint,
    id: complaintId,
    complaintId,
    userId: userId || complaint.userId || 'demo-student-iu2022cse045',
    createdAt: complaint.createdAt || nowDisplay,
    updatedAt: complaint.updatedAt || nowDisplay,
  };

  // Always update local cache for instant responsiveness
  saveComplaint(fullComplaint);

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, COMPLAINTS_COLLECTION, complaintId), {
      complaintId,
      userId: fullComplaint.userId,
      title: fullComplaint.title,
      category: fullComplaint.category,
      location: fullComplaint.location,
      description: fullComplaint.description,
      status: fullComplaint.status,
      priority: fullComplaint.priority,
      assignedTo: fullComplaint.assignedTo || 'Central Care Desk (Routing)',
      remarks: fullComplaint.remarks || 'Complaint registered. Assigned officer will inspect and update status.',
      studentName: fullComplaint.studentName || 'IU Student',
      studentRollNo: fullComplaint.studentRollNo || '',
      createdAtDisplay: fullComplaint.createdAt,
      updatedAtDisplay: fullComplaint.updatedAt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  return fullComplaint;
}

export async function updateComplaintStatusRecord(
  complaintId: string,
  updates: Partial<Pick<Complaint, 'status' | 'assignedTo' | 'remarks' | 'priority'>>
): Promise<Complaint[]> {
  const nowDisplay = new Date().toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const localUpdated = updateComplaintInStorage(complaintId, {
    ...updates,
    updatedAt: nowDisplay,
  });

  if (isFirebaseConfigured && db) {
    const docRef = doc(db, COMPLAINTS_COLLECTION, complaintId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      await updateDoc(docRef, {
        ...updates,
        updatedAtDisplay: nowDisplay,
        updatedAt: serverTimestamp(),
      });
    } else {
      // If it was a seeded sample ticket not yet persisted in Firestore, create it with updated fields
      const existing = localUpdated.find((c) => c.id === complaintId);
      if (existing) {
        await setDoc(docRef, {
          complaintId: existing.id,
          userId: existing.userId || 'demo-student-iu2022cse045',
          title: existing.title,
          category: existing.category,
          location: existing.location,
          description: existing.description,
          status: existing.status,
          priority: existing.priority,
          assignedTo: existing.assignedTo || 'Campus Maintenance Team',
          remarks: existing.remarks || '',
          studentName: existing.studentName || 'Aarav Sharma',
          studentRollNo: existing.studentRollNo || 'IU2022CSE045',
          createdAtDisplay: existing.createdAt,
          updatedAtDisplay: nowDisplay,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
  }

  return localUpdated;
}

export async function seedSampleComplaintsToFirestore(): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    setStoredComplaints(INITIAL_COMPLAINTS);
    return;
  }

  const batchPromises = INITIAL_COMPLAINTS.map((item) =>
    setDoc(
      doc(db!, COMPLAINTS_COLLECTION, item.id),
      {
        complaintId: item.id,
        userId: item.userId || 'demo-student-iu2022cse045',
        title: item.title,
        category: item.category,
        location: item.location,
        description: item.description,
        status: item.status,
        priority: item.priority,
        assignedTo: item.assignedTo || 'Central Care Desk',
        remarks: item.remarks || '',
        studentName: item.studentName || 'Aarav Sharma',
        studentRollNo: item.studentRollNo || 'IU2022CSE045',
        createdAtDisplay: item.createdAt,
        updatedAtDisplay: item.updatedAt || item.createdAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )
  );
  await Promise.all(batchPromises);
}

export function subscribeToComplaints(
  callback: (complaints: Complaint[]) => void,
  filterUserId?: string
): () => void {
  if (isFirebaseConfigured && db) {
    const complaintsRef = collection(db, COMPLAINTS_COLLECTION);
    const q = filterUserId
      ? query(complaintsRef, where('userId', '==', filterUserId))
      : query(complaintsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty && !filterUserId) {
          callback(getStoredComplaints());
          return;
        }
        const items = snapshot.docs.map((d) =>
          mapDocToComplaint(d.id, d.data() as Record<string, unknown>)
        );
        if (items.length > 0) {
          setStoredComplaints(items);
          callback(items);
        } else {
          // If new student hasn't submitted to Firestore yet, check local cache or empty list
          callback(getStoredComplaints().filter((c) => !filterUserId || c.userId === filterUserId || c.userId === 'demo-student-iu2022cse045'));
        }
      },
      (error) => {
        console.error('Firestore subscription error, falling back to local cache:', error);
        callback(getStoredComplaints());
      }
    );

    return unsubscribe;
  }

  // Local storage real-time listener
  callback(getStoredComplaints());
  const handler = () => {
    callback(getStoredComplaints());
  };
  window.addEventListener('iu_complaints_updated', handler);
  return () => {
    window.removeEventListener('iu_complaints_updated', handler);
  };
}

export async function findComplaintById(complaintId: string): Promise<Complaint | null> {
  const cleanId = complaintId.trim().toUpperCase();
  if (!cleanId) return null;

  if (isFirebaseConfigured && db) {
    try {
      const exactDoc = await getDoc(doc(db, COMPLAINTS_COLLECTION, cleanId));
      if (exactDoc.exists()) {
        return mapDocToComplaint(exactDoc.id, exactDoc.data() as Record<string, unknown>);
      }
      const allSnap = await getDocs(collection(db, COMPLAINTS_COLLECTION));
      const matched = allSnap.docs.find(
        (d) =>
          d.id.toUpperCase().includes(cleanId) ||
          String(d.data().complaintId || '')
            .toUpperCase()
            .includes(cleanId)
      );
      if (matched) {
        return mapDocToComplaint(matched.id, matched.data() as Record<string, unknown>);
      }
    } catch (error) {
      console.error('Firestore lookup failed, checking local cache:', error);
    }
  }

  const local = getStoredComplaints().find(
    (c) => c.id.toUpperCase().includes(cleanId) || c.title.toUpperCase().includes(cleanId)
  );
  return local || null;
}
