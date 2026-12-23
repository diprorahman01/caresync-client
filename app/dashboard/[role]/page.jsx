"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Private, fail } from "../../../components/Session";
import { api } from "../../../lib/api";
import Workspace from "../../../components/Workspace";
import Patient from "../../../components/Patient";
import Admin from "../../../components/Admin";
import Operator from "../../../components/Operator";
function Board({ role }) {
  const [data, set] = useState(null);
  async function reload() {
    try {
      if (role === "admin") set({ overview: await api("/admin/overview") });
      else {
        const visits = await api("/appointments");
        set(
          role === "operator"
            ? {
                visits,
                slots: await api("/slots"),
                stats: await api("/analytics/operator"),
              }
            : { visits },
        );
      }
    } catch (e) {
      fail(e);
    }
  }
  useEffect(() => {
    reload();
    const timer = setInterval(reload, 20000);
    return () => clearInterval(timer);
  }, [role]);
  const View = { admin: Admin, operator: Operator, patient: Patient }[role];
  return <Workspace role={role} data={data} reload={reload} View={View} />;
}
export default function Page() {
  const { role } = useParams();
  return (
    <Private role={role}>
      <Board key={role} role={role} />
    </Private>
  );
}
