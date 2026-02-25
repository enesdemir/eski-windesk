import React, { useMemo, useRef, useState } from "react";
import { Toolbar } from "primereact/toolbar";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Checkbox } from "primereact/checkbox";
import { Toast } from "primereact/toast";
import { Badge } from "primereact/badge";
import { Panel } from "primereact/panel";
import { Card } from "primereact/card";
import { TabView, TabPanel } from "primereact/tabview";

// --- Mock helpers ---
const statusSeverity = (s: "Invited" | "Arrived" | "Admitted" | "Denied" | "Exited") =>
    ({ Invited: "info", Arrived: "warning", Admitted: "success", Denied: "danger", Exited: "secondary" }[s] || "info");

const nowIso = () => new Date().toISOString();

const seedExpected = [
    { id: 1, fullName: "Deniz Kara", phone: "+90 532 111 22 33", plate: "34 ABC 123", host: "A Blok Daire 12", validFrom: nowIso(), validTo: nowIso(), status: "Invited", purpose: "Görüşme", passType: "QR" },
    { id: 2, fullName: "Efe Çelik", phone: "+90 555 333 22 11", plate: "06 DEF 456", host: "B Blok Ofis 401", validFrom: nowIso(), validTo: nowIso(), status: "Invited", purpose: "Teslimat", passType: "QR" },
    { id: 3, fullName: "Mina Öz", phone: "+90 533 444 55 66", plate: "", host: "A Blok Daire 8", validFrom: nowIso(), validTo: nowIso(), status: "Invited", purpose: "Misafir", passType: "QR" },
];

const seedInside = [
    { id: 101, visitId: 1, fullName: "Seda Aksoy", host: "A Blok Daire 7", plate: "34 XYZ 987", admittedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString() },
    { id: 102, visitId: 2, fullName: "Ahmet Demir", host: "B Blok Ofis 305", plate: "", admittedAt: new Date(Date.now() - 1000 * 60 * 75).toISOString() },
];

const seedApprovals = [
  { id: 5001, fullName: "Yemeksepeti Kurye", phone: "-", host: "A Blok Daire 12", reason: "Yemek teslimi", type: "Kurye", status: "Pending" },
];

const seedEvents = [
  { id: "e1", ts: new Date().toISOString(), who: "Plaka 34 ABC 123", action: "Scan", result: "Matched visit #1 (Invited)" },
  { id: "e2", ts: new Date(Date.now() - 1000 * 60 * 5).toISOString(), who: "QR 9F3K...", action: "Admit", result: "Turnike açıldı" },
  { id: "e3", ts: new Date(Date.now() - 1000 * 60 * 12).toISOString(), who: "Manuel", action: "Exit", result: "Ziyaret #88 çıkış verildi" },
];

// --- Component ---
export default function VisitorTrackingComponent() {
  const toast = useRef(null);

  const [search, setSearch] = useState("");
  const [expected, setExpected] = useState(seedExpected);
  const [inside, setInside] = useState(seedInside);
  const [approvals, setApprovals] = useState(seedApprovals);
  const [events, setEvents] = useState(seedEvents);

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkIn, setWalkIn] = useState({ fullName: "", phone: "", host: "", purpose: "Ziyaret", plate: "", valid: new Date(), needsApproval: true });

  const filteredExpected = useMemo(() => {
    if (!search) return expected;
    const s = search.toLowerCase();
    return expected.filter((r) =>
      [r.fullName, r.phone, r.plate, r.host, r.purpose].some((x) => (x || "").toLowerCase().includes(s))
    );
  }, [search, expected]);

  const filteredInside = useMemo(() => {
    if (!search) return inside;
    const s = search.toLowerCase();
    return inside.filter((r) => [r.fullName, r.plate, r.host].some((x) => (x || "").toLowerCase().includes(s)));
  }, [search, inside]);

  const rightToolbar = (
    <div className="flex items-center gap-2">
      <span className="p-input-icon-left">
        <i className="pi pi-search" />
        <InputText value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ad / Telefon / Plaka / QR" />
      </span>
      <Button label="QR Tara" icon="pi pi-qrcode" severity="help" onClick={() => toast.current?.show({ severity: "info", summary: "QR", detail: "Kamera entegrasyon noktası", life: 2000 })} />
      <Button label="Walk‑in" icon="pi pi-user-plus" onClick={() => setWalkInOpen(true)} />
    </div>
  );

  const leftToolbar = (
    <div className="flex items-center gap-2">
      <i className="pi pi-shield p-mr-2" />
      <span className="font-semibold">Güvenlik Paneli</span>
      <Badge value={filteredInside.length} severity="success" className="ml-2" />
      <span className="text-sm opacity-70 ml-2">(Şu an içeride)</span>
    </div>
  );

  const admitTemplate = (row) => (
    <div className="flex gap-2">
      <Button icon="pi pi-check" rounded aria-label="Admit" severity="success" onClick={() => admit(row)} />
      <Button icon="pi pi-times" rounded aria-label="Deny" severity="danger" onClick={() => deny(row)} />
    </div>
  );

  const exitTemplate = (row) => (
    <Button icon="pi pi-sign-out" label="Çıkış Ver" size="small" onClick={() => exit(row)} />
  );

  const statusTag = (row) => <Tag value={row.status} severity={statusSeverity(row.status)} />;

  function admit(row) {
    setExpected((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: "Admitted" } : r)));
    setInside((prev) => [{ id: Math.random(), visitId: row.id, fullName: row.fullName, host: row.host, plate: row.plate, admittedAt: nowIso() }, ...prev]);
    setEvents((prev) => [{ id: Math.random().toString(), ts: nowIso(), who: row.fullName, action: "Admit", result: `Visit #${row.id} admitted` }, ...prev]);
    toast.current?.show({ severity: "success", summary: "Giriş verildi", detail: row.fullName });
  }

  function deny(row) {
    setExpected((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: "Denied" } : r)));
    setEvents((prev) => [{ id: Math.random().toString(), ts: nowIso(), who: row.fullName, action: "Deny", result: `Visit #${row.id} denied` }, ...prev]);
    toast.current?.show({ severity: "warn", summary: "Reddedildi", detail: row.fullName });
  }

  function exit(row) {
    setInside((prev) => prev.filter((r) => r.id !== row.id));
    setEvents((prev) => [{ id: Math.random().toString(), ts: nowIso(), who: row.fullName, action: "Exit", result: `Visit #${row.visitId} exited` }, ...prev]);
    toast.current?.show({ severity: "info", summary: "Çıkış verildi", detail: row.fullName });
  }

  function approveIncoming(row) {
    setApprovals((p) => p.filter((r) => r.id !== row.id));
    const newVisit = { id: Math.floor(Math.random() * 10000), fullName: row.fullName, phone: row.phone, host: row.host, plate: "", validFrom: nowIso(), validTo: nowIso(), status: "Arrived", purpose: row.reason, passType: "QR" };
    setExpected((p) => [newVisit, ...p]);
    toast.current?.show({ severity: "success", summary: "Onaylandı", detail: `${row.fullName} kapıda` });
  }

  function denyIncoming(row) {
    setApprovals((p) => p.filter((r) => r.id !== row.id));
    toast.current?.show({ severity: "warn", summary: "Reddedildi", detail: row.fullName });
  }

  function submitWalkIn() {
    setWalkInOpen(false);
    if (walkIn.needsApproval) {
      const req = { id: Math.floor(Math.random() * 10000), fullName: walkIn.fullName, phone: walkIn.phone, host: walkIn.host, reason: walkIn.purpose, type: "Walk-in", status: "Pending" };
      setApprovals((p) => [req, ...p]);
      toast.current?.show({ severity: "info", summary: "Onay bekliyor", detail: walkIn.fullName });
    } else {
      const v = { id: Math.floor(Math.random() * 10000), fullName: walkIn.fullName, phone: walkIn.phone, host: walkIn.host, plate: walkIn.plate, validFrom: nowIso(), validTo: nowIso(), status: "Invited", purpose: walkIn.purpose, passType: "QR" };
      setExpected((p) => [v, ...p]);
      toast.current?.show({ severity: "success", summary: "Kayıt oluşturuldu", detail: walkIn.fullName });
    }
    setWalkIn({ fullName: "", phone: "", host: "", purpose: "Ziyaret", plate: "", valid: new Date(), needsApproval: true });
  }

  const walkInDialog = (
    <Dialog header="Walk‑in Ziyaretçi" visible={walkInOpen} style={{ width: 520 }} modal onHide={() => setWalkInOpen(false)} footer={
      <div className="flex justify-end gap-2">
        <Button label="İptal" text onClick={() => setWalkInOpen(false)} />
        <Button label="Kaydet" icon="pi pi-save" onClick={submitWalkIn} />
      </div>
    }>
      <div className="grid p-fluid gap-3">
        <div className="col-12">
          <label className="block text-sm mb-1">Ad Soyad</label>
          <InputText value={walkIn.fullName} onChange={(e) => setWalkIn({ ...walkIn, fullName: e.target.value })} placeholder="Örn. Ali Yılmaz" />
        </div>
        <div className="col-6">
          <label className="block text-sm mb-1">Telefon</label>
          <InputText value={walkIn.phone} onChange={(e) => setWalkIn({ ...walkIn, phone: e.target.value })} placeholder="Örn. +90 5xx ..." />
        </div>
        <div className="col-6">
          <label className="block text-sm mb-1">Araç Plakası</label>
          <InputText value={walkIn.plate} onChange={(e) => setWalkIn({ ...walkIn, plate: e.target.value })} placeholder="Örn. 34 ABC 123" />
        </div>
        <div className="col-8">
          <label className="block text-sm mb-1">Gidilen Birim</label>
          <InputText value={walkIn.host} onChange={(e) => setWalkIn({ ...walkIn, host: e.target.value })} placeholder="Örn. A Blok Daire 12" />
        </div>
        <div className="col-4">
          <label className="block text-sm mb-1">Geçerlilik</label>
          <Calendar value={walkIn.valid} onChange={(e) => setWalkIn({ ...walkIn, valid: e.value })} showIcon showTime hourFormat="24" />
        </div>
        <div className="col-8">
          <label className="block text-sm mb-1">Sebep</label>
          <Dropdown value={walkIn.purpose} onChange={(e) => setWalkIn({ ...walkIn, purpose: e.value })} options={["Ziyaret", "Teslimat", "Servis"]} placeholder="Seçiniz" />
        </div>
        <div className="col-4 flex items-center gap-2 mt-4">
          <Checkbox inputId="needsApproval" checked={walkIn.needsApproval} onChange={(e) => setWalkIn({ ...walkIn, needsApproval: e.checked })} />
          <label htmlFor="needsApproval">Sakin onayı gerekli</label>
        </div>
      </div>
    </Dialog>
  );

  return (
    <div className="p-3">
      <Toast ref={toast} />
      <Toolbar start={leftToolbar} end={rightToolbar} className="mb-3" />

      <div className="grid">
        {/* LEFT Column */}
        <div className="col-12 lg:col-8">
          <TabView>
            <TabPanel header={<span>Beklenenler <Badge value={filteredExpected.length} className="ml-2" /></span>}>
              <DataTable value={filteredExpected} paginator rows={5} size="small" responsiveLayout="scroll" emptyMessage="Kayıt yok">
                <Column header="#" body={(row, opts) => opts.rowIndex + 1} style={{ width: 60 }} />
                <Column field="fullName" header="Ziyaretçi" sortable />
                <Column field="host" header="Birim" sortable />
                <Column field="plate" header="Plaka" style={{ width: 120 }} />
                <Column field="purpose" header="Sebep" style={{ width: 120 }} />
                <Column field="status" header="Durum" body={statusTag} style={{ width: 140 }} />
                <Column header="İşlem" body={admitTemplate} style={{ width: 140 }} />
              </DataTable>
            </TabPanel>

            <TabPanel header={<span>Bugün İçeride <Badge severity="success" value={filteredInside.length} className="ml-2" /></span>}>
              <DataTable value={filteredInside} paginator rows={5} size="small" responsiveLayout="scroll" emptyMessage="Kayıt yok">
                <Column header="#" body={(row, opts) => opts.rowIndex + 1} style={{ width: 60 }} />
                <Column field="fullName" header="Ziyaretçi" sortable />
                <Column field="host" header="Birim" sortable />
                <Column field="plate" header="Plaka" style={{ width: 120 }} />
                <Column field="admittedAt" header="Giriş Saati" body={(r) => new Date(r.admittedAt).toLocaleTimeString()} style={{ width: 150 }} />
                <Column header="İşlem" body={exitTemplate} style={{ width: 160 }} />
              </DataTable>
            </TabPanel>
          </TabView>
        </div>

        {/* RIGHT Column */}
        <div className="col-12 lg:col-4">
          <div className="grid">
            <div className="col-12">
              <Panel header="Hızlı Aksiyonlar">
                <div className="grid">
                  <div className="col-6">
                    <Card className="cursor-pointer" onClick={() => toast.current?.show({ severity: "info", summary: "QR", detail: "QR okuma entegrasyonu" })}>
                      <div className="flex items-center gap-2">
                        <i className="pi pi-qrcode" /> <span>QR Tara</span>
                      </div>
                    </Card>
                  </div>
                  <div className="col-6">
                    <Card className="cursor-pointer" onClick={() => setWalkInOpen(true)}>
                      <div className="flex items-center gap-2">
                        <i className="pi pi-user-plus" /> <span>Walk‑in</span>
                      </div>
                    </Card>
                  </div>
                  <div className="col-6">
                    <Card className="cursor-pointer" onClick={() => toast.current?.show({ severity: "info", summary: "Kurye", detail: "Kurye kısa akışı" })}>
                      <div className="flex items-center gap-2">
                        <i className="pi pi-send" /> <span>Kurye</span>
                      </div>
                    </Card>
                  </div>
                  <div className="col-6">
                    <Card className="cursor-pointer" onClick={() => toast.current?.show({ severity: "info", summary: "Etkinlik", detail: "Toplu giriş modu" })}>
                      <div className="flex items-center gap-2">
                        <i className="pi pi-users" /> <span>Etkinlik</span>
                      </div>
                    </Card>
                  </div>
                </div>
              </Panel>
            </div>

            <div className="col-12">
              <Panel header={<span>Kapıda Onay Bekleyenler <Badge value={approvals.length} className="ml-2" /></span>}>
                <DataTable value={approvals} size="small" responsiveLayout="scroll" emptyMessage="Bekleyen yok">
                  <Column field="fullName" header="Ad" />
                  <Column field="host" header="Birim" />
                  <Column field="reason" header="Sebep" />
                  <Column header="İşlem" body={(row) => (
                    <div className="flex gap-2">
                      <Button icon="pi pi-check" rounded severity="success" onClick={() => approveIncoming(row)} />
                      <Button icon="pi pi-times" rounded severity="danger" onClick={() => denyIncoming(row)} />
                    </div>
                  )} />
                </DataTable>
              </Panel>
            </div>

            <div className="col-12">
              <Panel header="Son Erişim Olayları">
                <ul className="list-none m-0 p-0">
                  {events.map((e) => (
                    <li key={e.id} className="flex items-center justify-between py-2 border-bottom-1 surface-border">
                      <div>
                        <div className="font-medium">{e.who}</div>
                        <small className="opacity-70">{e.action} · {e.result}</small>
                      </div>
                      <small>{new Date(e.ts).toLocaleTimeString()}</small>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>
        </div>
      </div>

      {walkInDialog}
    </div>
  );
}
