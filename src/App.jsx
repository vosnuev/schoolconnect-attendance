import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Layout from "@/Layout";
import RequireAuth from "@/components/RequireAuth";
import { AuthProvider } from "@/lib/AuthContext";
import PageNotFound from "@/lib/PageNotFound";
import AttendanceForm from "@/pages/AttendanceForm";
import AttendanceList from "@/pages/AttendanceList";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import ParentForm from "@/pages/ParentForm";
import SubjectTeacherView from "@/pages/SubjectTeacherView";

const inLayout = (page) => <Layout>{page}</Layout>;
const signedInOnly = (page) => inLayout(<RequireAuth>{page}</RequireAuth>);

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={inLayout(<AttendanceForm />)} />
          <Route path="/attendanceform" element={inLayout(<AttendanceForm />)} />
          <Route path="/parentform" element={inLayout(<ParentForm />)} />
          <Route path="/dashboard" element={signedInOnly(<Dashboard />)} />
          <Route path="/attendancelist" element={signedInOnly(<AttendanceList />)} />
          <Route path="/subjectteacherview" element={signedInOnly(<SubjectTeacherView />)} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
