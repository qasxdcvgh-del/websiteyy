import { create } from 'zustand';

interface Course {
  _id: string;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  teacherId?: any;
}

interface CourseState {
  courses: Course[];
  selectedCourse: Course | null;
  isLoading: boolean;
  setCourses: (courses: Course[]) => void;
  setSelectedCourse: (course: Course | null) => void;
  setLoading: (status: boolean) => void;
  addCourse: (course: Course) => void;
  removeCourse: (id: string) => void;
}

export const useCourseStore = create<CourseState>((set) => ({
  courses: [],
  selectedCourse: null,
  isLoading: false,
  setCourses: (courses) => set({ courses }),
  setSelectedCourse: (selectedCourse) => set({ selectedCourse }),
  setLoading: (isLoading) => set({ isLoading }),
  addCourse: (course) => set((state) => ({ courses: [...state.courses, course] })),
  removeCourse: (id) => set((state) => ({ courses: state.courses.filter(c => c._id !== id) }))
}));
