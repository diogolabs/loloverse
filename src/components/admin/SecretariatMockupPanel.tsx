"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  FilePlus2,
  Lock,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useLoloverse } from "@/context/LoloverseContext";
import { SEGMENT_LABELS } from "@/data/mockData";
import { EnrollmentRecord, SchoolSegment } from "@/types";

export function SecretariatMockupPanel() {
  const { state } = useLoloverse();
  const [localAdded, setLocalAdded] = useState<EnrollmentRecord[]>([]);
  const [segmentFilter, setSegmentFilter] = useState<"todos" | SchoolSegment>("todos");
  const [classFilter, setClassFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);

  // Campos do mockup de nova matrícula
  const [newStudentName, setNewStudentName] = useState("");
  const [newClassId, setNewClassId] = useState(state.classes[0]?.id || "class-1a");
  const [newGuardianName, setNewGuardianName] = useState("");
  const [newGuardianPhone, setNewGuardianPhone] = useState("(11) 99999-0000");
  const [docBirthCert, setDocBirthCert] = useState(true);
  const [docCpf, setDocCpf] = useState(true);
  const [docHistory, setDocHistory] = useState(true);
  const [docVaccine, setDocVaccine] = useState(true);
  const [docResidence, setDocResidence] = useState(true);
  const [docGuardianId, setDocGuardianId] = useState(true);
  const [contract45Ack, setContract45Ack] = useState(true);
  const [lgpdAcademic, setLgpdAcademic] = useState(true);
  const [lgpdImage, setLgpdImage] = useState(false);
  const [lgpdHealth, setLgpdHealth] = useState(true);
  const [lgpdThirdParty, setLgpdThirdParty] = useState(false);

  const allEnrollments = useMemo(
    () => [...localAdded, ...(state.enrollments || [])],
    [localAdded, state.enrollments]
  );

  const filteredClasses = useMemo(() => {
    if (segmentFilter === "todos") return state.classes;
    return state.classes.filter((c) => c.segment === segmentFilter);
  }, [state.classes, segmentFilter]);

  const filteredEnrollments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEnrollments.filter((enr) => {
      if (segmentFilter !== "todos" && enr.segment !== segmentFilter) return false;
      if (classFilter !== "all" && enr.classId !== classFilter) return false;
      if (
        q &&
        !enr.studentName.toLowerCase().includes(q) &&
        !enr.protocol.toLowerCase().includes(q) &&
        !enr.guardianName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allEnrollments, segmentFilter, classFilter, search]);

  const stats = useMemo(() => {
    const total = allEnrollments.length;
    const active = allEnrollments.filter((e) => e.status === "ativa").length;
    const pending = allEnrollments.filter((e) => e.status === "pendente_docs").length;
    const lgpdOk = allEnrollments.filter((e) => e.lgpdConsent.academicDataConsent).length;
    return { total, active, pending, lgpdOk };
  }, [allEnrollments]);

  const handleSimulateEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newGuardianName.trim() || !lgpdAcademic) return;
    const cls = state.classes.find((c) => c.id === newClassId) || state.classes[0];
    if (!cls) return;

    const allDocsOk =
      docBirthCert &&
      docCpf &&
      docHistory &&
      docVaccine &&
      docResidence &&
      docGuardianId;

    const nextNum = String(allEnrollments.length + 1).padStart(4, "0");
    const newRecord: EnrollmentRecord = {
      id: `enr-sim-${Date.now()}`,
      protocol: `MAT-2026-${nextNum}`,
      studentId: `stu-sim-${Date.now()}`,
      studentName: newStudentName.trim(),
      classId: cls.id,
      grade: cls.grade,
      segment: cls.segment,
      shift: cls.period,
      status: allDocsOk ? "ativa" : "pendente_docs",
      enrolledAt: new Date().toISOString().slice(0, 10),
      guardianName: newGuardianName.trim(),
      guardianRelation: "Responsável Legal",
      guardianPhone: newGuardianPhone.trim() || "(11) 99999-0000",
      financialGuardianName: newGuardianName.trim(),
      contractNotice45DaysAck: contract45Ack,
      documents: {
        birthCertOrRg: docBirthCert,
        studentCpf: docCpf,
        schoolHistory: docHistory,
        vaccinationCard: docVaccine,
        proofOfResidence: docResidence,
        guardianIdAndCpf: docGuardianId,
      },
      lgpdConsent: {
        academicDataConsent: lgpdAcademic,
        imageUseConsent: lgpdImage,
        healthInfoConsent: lgpdHealth,
        thirdPartyAppsConsent: lgpdThirdParty,
        signedBy: newGuardianName.trim(),
        signedAt: new Date().toISOString().slice(0, 10),
      },
    };

    setLocalAdded((prev) => [newRecord, ...prev]);
    setNewStudentName("");
    setNewGuardianName("");
    setShowNewForm(false);
  };

  return (
    <div className="space-y-6">
      {/* KPIs de Secretaria */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sketch-card p-4 bg-[#FEF9C3]">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase text-zinc-700">
            <span>Alunos Matriculados</span>
            <Users className="w-4 h-4 text-zinc-900" />
          </div>
          <p className="font-hand text-3xl text-zinc-900 mt-1">{stats.total}</p>
          <p className="text-[11px] font-semibold text-zinc-700">
            {state.classes.length} séries · 10 alunos/turma
          </p>
        </div>

        <div className="sketch-card p-4 bg-[#D1FAE5]">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase text-emerald-900">
            <span>Matrículas Ativas</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-900" />
          </div>
          <p className="font-hand text-3xl text-emerald-950 mt-1">{stats.active}</p>
          <p className="text-[11px] font-semibold text-emerald-900">
            Documentação 100% regular
          </p>
        </div>

        <div className="sketch-card p-4 bg-[#FFEDD5]">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase text-amber-900">
            <span>Docs Pendentes</span>
            <AlertTriangle className="w-4 h-4 text-amber-900" />
          </div>
          <p className="font-hand text-3xl text-amber-950 mt-1">{stats.pending}</p>
          <p className="text-[11px] font-semibold text-amber-900">
            Acesso mantido c/ prazo legal
          </p>
        </div>

        <div className="sketch-card p-4 bg-[#EDE9FE]">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase text-violet-900">
            <span>LGPD Art. 14</span>
            <Lock className="w-4 h-4 text-violet-900" />
          </div>
          <p className="font-hand text-3xl text-violet-950 mt-1">{stats.lgpdOk}</p>
          <p className="text-[11px] font-semibold text-violet-900">
            Termos separados do contrato
          </p>
        </div>
      </section>

      {/* Guia de Conformidade Legal */}
      <section className="sketch-card p-4 bg-white border-2 border-zinc-900 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-emerald-700" />
            <h2 className="font-hand text-2xl text-zinc-900">
              Conformidade Legal na Matrícula (LDB · ECA · LGPD · Lei 9.870/99)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="sketch-btn px-3.5 py-2 text-xs bg-[#10B981] text-zinc-950"
          >
            <FilePlus2 className="w-4 h-4" />
            {showNewForm ? "Fechar Simulador" : "Simular Nova Matrícula"}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-zinc-700">
          <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-300">
            <p className="font-extrabold text-zinc-900">1. Documentação Mínima</p>
            <p className="mt-0.5">
              Certidão/RG, CPF, Histórico/Transferência, Vacinação, Comprovante de Residência e RG/CPF do responsável. Na rede pública, falta de doc não impede a vaga.
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-300">
            <p className="font-extrabold text-rose-950">2. Proibições Expressas</p>
            <p className="mt-0.5">
              Proibido exigir laudo médico PCD/TEA como condição ou cobrar taxa extra (Lei 7.853/89), pedir comprovante de renda na matrícula comum ou reter histórico por inadimplência.
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-violet-50 border border-violet-300">
            <p className="font-extrabold text-violet-950">3. Contrato & LGPD Art. 14</p>
            <p className="mt-0.5">
              Proposta e valores divulgados 45 dias antes (Lei 9.870/99). Consentimento de menores (imagem, apps terceiros, saúde) em termo separado do contrato.
            </p>
          </div>
        </div>
      </section>

      {/* Simulador de Nova Matrícula */}
      {showNewForm && (
        <form
          onSubmit={handleSimulateEnrollment}
          className="sketch-card p-5 bg-[#FEFCE8] space-y-4"
        >
          <h3 className="font-hand text-2xl text-zinc-900 flex items-center gap-2">
            <FileCheck2 className="w-5 h-5" />
            Simulador de Matrícula Legal (Mockup)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Nome completo do aluno"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              className="sketch-input px-3 py-2 text-xs bg-white"
            />
            <select
              value={newClassId}
              onChange={(e) => setNewClassId(e.target.value)}
              className="sketch-input px-3 py-2 text-xs bg-white"
            >
              {state.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.grade} · {c.period}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Responsável legal / financeiro"
              value={newGuardianName}
              onChange={(e) => setNewGuardianName(e.target.value)}
              className="sketch-input px-3 py-2 text-xs bg-white"
            />
            <input
              type="text"
              placeholder="Telefone do responsável"
              value={newGuardianPhone}
              onChange={(e) => setNewGuardianPhone(e.target.value)}
              className="sketch-input px-3 py-2 text-xs bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-white border-2 border-zinc-900 space-y-2">
              <p className="text-xs font-extrabold uppercase text-zinc-900">
                Checklist Documental (Minimização LGPD)
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={docBirthCert} onChange={(e) => setDocBirthCert(e.target.checked)} />
                  Certidão / RG
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={docCpf} onChange={(e) => setDocCpf(e.target.checked)} />
                  CPF do Aluno
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={docHistory} onChange={(e) => setDocHistory(e.target.checked)} />
                  Histórico / Transf.
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={docVaccine} onChange={(e) => setDocVaccine(e.target.checked)} />
                  Carteira Vacinação
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={docResidence} onChange={(e) => setDocResidence(e.target.checked)} />
                  Comp. Residência
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={docGuardianId} onChange={(e) => setDocGuardianId(e.target.checked)} />
                  RG/CPF Responsável
                </label>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-white border-2 border-zinc-900 space-y-2">
              <p className="text-xs font-extrabold uppercase text-violet-900">
                Termo LGPD Art. 14 (Separado do Contrato) & Lei 9.870/99
              </p>
              <div className="space-y-1.5 text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="checkbox" checked={contract45Ack} onChange={(e) => setContract45Ack(e.target.checked)} />
                  Ciência prévia de contrato/anuidade (45 dias — Lei 9.870/99)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="checkbox" required checked={lgpdAcademic} onChange={(e) => setLgpdAcademic(e.target.checked)} />
                  Consentimento para dados acadêmicos obrigatórios (Art. 14)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={lgpdHealth} onChange={(e) => setLgpdHealth(e.target.checked)} />
                  Dados de saúde/alergias (acesso restrito à coordenação/saúde)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={lgpdImage} onChange={(e) => setLgpdImage(e.target.checked)} />
                  Uso de imagem institucional (opcional, não condiciona matrícula)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={lgpdThirdParty} onChange={(e) => setLgpdThirdParty(e.target.checked)} />
                  Apps educacionais parceiros (opcional)
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="sketch-btn px-4 py-2 text-xs bg-zinc-900 text-[#FACC15]">
              Registrar Matrícula no Mockup
            </button>
          </div>
        </form>
      )}

      {/* Filtros & Lista de Matrículas */}
      <section className="sketch-card p-5 bg-white space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por aluno, protocolo (MAT-2026-...) ou responsável..."
              className="sketch-input w-full pl-9 pr-3 py-2 text-xs bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={segmentFilter}
              onChange={(e) => {
                setSegmentFilter(e.target.value as "todos" | SchoolSegment);
                setClassFilter("all");
              }}
              className="sketch-input px-3 py-2 text-xs bg-white font-bold"
            >
              <option value="todos">Todos os Segmentos</option>
              <option value="fund1">{SEGMENT_LABELS.fund1}</option>
              <option value="fund2">{SEGMENT_LABELS.fund2}</option>
              <option value="em">{SEGMENT_LABELS.em}</option>
            </select>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="sketch-input px-3 py-2 text-xs bg-white font-bold"
            >
              <option value="all">Todas as Séries/Turmas ({filteredClasses.length})</option>
              {filteredClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.grade} ({c.period})
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-xs font-bold text-zinc-600">
          Exibindo {filteredEnrollments.length} de {allEnrollments.length} matrículas
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b-2 border-zinc-900 bg-zinc-100">
                <th className="py-2 px-3 font-extrabold">Protocolo</th>
                <th className="py-2 px-3 font-extrabold">Aluno</th>
                <th className="py-2 px-3 font-extrabold">Série / Segmento</th>
                <th className="py-2 px-3 font-extrabold">Responsável Legal</th>
                <th className="py-2 px-3 font-extrabold">Docs (6 itens)</th>
                <th className="py-2 px-3 font-extrabold">LGPD Art. 14</th>
                <th className="py-2 px-3 font-extrabold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnrollments.map((enr) => {
                const docsCount = Object.values(enr.documents).filter(Boolean).length;
                return (
                  <tr key={enr.id} className="border-b border-zinc-200 hover:bg-zinc-50">
                    <td className="py-2 px-3 font-mono font-bold text-zinc-800">
                      {enr.protocol}
                    </td>
                    <td className="py-2 px-3 font-bold text-zinc-900">
                      {enr.studentName}
                      {enr.healthAlertNote && (
                        <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[10px] rounded bg-rose-100 text-rose-900 font-bold">
                          Saúde
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <span className="font-bold text-zinc-900">{enr.grade}</span>
                      <span className="text-zinc-500"> · {enr.shift}</span>
                    </td>
                    <td className="py-2 px-3 text-zinc-700">
                      {enr.guardianName}{" "}
                      <span className="text-[10px] text-zinc-500">
                        ({enr.guardianRelation})
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 rounded border font-bold ${
                          docsCount === 6
                            ? "bg-emerald-100 border-emerald-700 text-emerald-900"
                            : "bg-amber-100 border-amber-700 text-amber-900"
                        }`}
                      >
                        {docsCount}/6
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex flex-wrap gap-1">
                        <span className="px-1.5 py-0.5 rounded bg-violet-100 text-violet-900 text-[10px] font-bold">
                          Acad ✓
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            enr.lgpdConsent.imageUseConsent
                              ? "bg-blue-100 text-blue-900"
                              : "bg-zinc-200 text-zinc-700"
                          }`}
                        >
                          Img {enr.lgpdConsent.imageUseConsent ? "✓" : "✕"}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 rounded border font-extrabold uppercase text-[10px] ${
                          enr.status === "ativa"
                            ? "bg-emerald-200 border-zinc-900 text-zinc-900"
                            : "bg-amber-200 border-zinc-900 text-zinc-900"
                        }`}
                      >
                        {enr.status === "ativa" ? "Ativa" : "Doc. Pendente"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
