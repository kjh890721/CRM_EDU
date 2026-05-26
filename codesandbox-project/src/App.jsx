import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const COLORS = {
  bg: "#ffffff",
  bgSection: "#f6f6f6",
  sidebar: "#000000",
  sidebarHover: "#1a1a1a",
  primary: "#000000",
  primaryHover: "#1a1a1a",
  text: "#000000",
  textSecondary: "#4b4b4b",
  textMuted: "#afafaf",
  border: "#e2e2e2",
  borderLight: "#efefef",
  card: "#ffffff",
  chipBg: "#efefef",
  hoverGray: "#e2e2e2",
  success: "#06773c",
  successBg: "#e6f4ec",
  warning: "#7a4f01",
  warningBg: "#fbf1d9",
  danger: "#bb032a",
  dangerBg: "#ffeae5",
};

const INITIAL_STUDENTS = [
  { id: 1, name: "김민준", parent: "김성호", grade: "중2", phone: "010-1234-5678", interest: "중등 선행반 (수학)", status: "상담완료", score: 87, memo: "중등 선행반에 높은 관심. 이번 달 등록 가능성 높음.", lastCall: "오늘 14:30", priceSensitive: true, recontact: true, aiSummary: "중등 선행반 관심이 높고 가격 문의가 있었으나 수업 품질을 더 중요하게 봄. 이번 달 등록 가능성이 높음." },
  { id: 2, name: "이서연", parent: "이미영", grade: "초6", phone: "010-2345-6789", interest: "초등 심화반 (영어)", status: "등록검토중", score: 72, memo: "영어 심화반 관심. 시간표 확인 후 결정 예정.", lastCall: "오늘 11:20", priceSensitive: false, recontact: false, aiSummary: "시간표 조정이 가능하면 등록 의향이 높음. 다른 학원과 비교 중." },
  { id: 3, name: "박지호", parent: "박현수", grade: "중3", phone: "010-3456-7890", interest: "고등 예비반 (국어)", status: "신규상담", score: 45, memo: "고등 대비 국어 문의. 아직 구체적 계획 없음.", lastCall: "오늘 10:05", priceSensitive: true, recontact: true, aiSummary: "고등 대비 관심은 있으나 시기가 이른 것으로 판단. 2개월 후 재상담 권장." },
  { id: 4, name: "최하은", parent: "최지영", grade: "중1", phone: "010-4567-8901", interest: "중등 기초반 (수학)", status: "등록완료", score: 95, memo: "즉시 등록 완료. 추가 과목 상담 예정.", lastCall: "어제 16:45", priceSensitive: false, recontact: false, aiSummary: "수학 기초반 등록 완료. 영어 추가 등록 가능성 높음." },
  { id: 5, name: "정예준", parent: "정수민", grade: "초5", phone: "010-5678-9012", interest: "초등 선행반 (수학)", status: "상담예정", score: 0, memo: "오후 4시 상담 예정", lastCall: "예정", priceSensitive: false, recontact: false, aiSummary: "" },
  { id: 6, name: "강윤서", parent: "강지혜", grade: "중2", phone: "010-6789-0123", interest: "중등 내신반 (과학)", status: "상담완료", score: 63, memo: "내신 대비 과학 수업 문의. 가격 비교 중.", lastCall: "오늘 13:10", priceSensitive: true, recontact: true, aiSummary: "가격 경쟁력이 핵심 요소. 할인 프로모션 안내 시 등록 가능성 상승." },
  { id: 7, name: "한도윤", parent: "한서준", grade: "고1", phone: "010-7890-1234", interest: "고등 내신반 (수학)", status: "등록검토중", score: 78, memo: "수학 내신 집중 코스 문의. 시험 대비 프로그램 관심.", lastCall: "오늘 09:30", priceSensitive: false, recontact: false, aiSummary: "시험 대비 니즈가 분명함. 빠른 등록 안내 시 전환 가능성 높음." },
];

const STATUS_MAP = {
  신규상담: { color: COLORS.text, bg: COLORS.chipBg },
  상담예정: { color: COLORS.text, bg: COLORS.chipBg },
  상담완료: { color: COLORS.warning, bg: COLORS.warningBg },
  등록검토중: { color: COLORS.warning, bg: COLORS.warningBg },
  등록완료: { color: COLORS.success, bg: COLORS.successBg },
  미등록: { color: COLORS.danger, bg: COLORS.dangerBg },
};


const BASE_SUMMARY_FORMATS = [
  { id: "consult-note", label: "상담일지", badge: "추천", desc: "학부모 상담 내용을 상담 이력으로 바로 저장하기 좋은 기본 포맷", output: ["상담 목적: 중등 선행반 등록 가능성 확인", "핵심 니즈: 주 3회 수업, 시험 대비, 개강일 확인", "우려 사항: 수강료와 시간표 비교", "후속 액션: 등록 안내 문자 발송, 3일 후 재상담"] },
  { id: "weekly-meeting", label: "주간회의", badge: "회의용", desc: "팀 회의에서 전환 가능성과 액션 현황을 공유하기 좋은 포맷", output: ["금주 주요 상담: 중등 선행반 관심 고객 유입", "전환 가능 고객: 김민준 학부모, 등록 가능성 높음", "이슈: 가격 민감 고객 대상 프로모션 안내 필요", "담당 액션: 안내 문자 발송 후 재상담 일정 확인"] },
  { id: "customer-history", label: "고객응대 이력", badge: "CRM", desc: "CRM에 누적 이력으로 남기기 좋은 짧고 정형화된 포맷", output: ["응대 채널: 전화", "고객 맥락: 수업 품질과 시간표를 함께 검토 중", "상담 결과: 등록 검토 단계로 전환 가능", "다음 접점: 결제 링크 및 개강 일정 안내"] },
  { id: "todo", label: "재상담 To-do", badge: "Action", desc: "통화 이후 할 일을 자동으로 뽑아주는 실행 중심 포맷", output: ["1. 등록 안내 문자 발송", "2. 수강료/시간표 FAQ 전달", "3. 3일 후 재상담 예약", "4. 미응답 시 원장 확인 콜 진행"] },
];

const recommendSummaryFormat = (student) => {
  if (!student) return "consult-note";
  if (student.recontact || student.priceSensitive) return "todo";
  if ((student.score || 0) >= 80) return "consult-note";
  return "customer-history";
};

const Icon = ({ d, size = 20, color = "currentColor", ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {typeof d === "string" ? <path d={d} /> : d}
  </svg>
);

const Icons = {
  Home: (p) => <Icon {...p} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />,
  Users: (p) => <Icon {...p} d={<><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></>} />,
  Phone: (p) => <Icon {...p} d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />,
  PhoneOff: (p) => <Icon {...p} d={<><path d="M10.68 13.31a16 16 0 003.41 2.6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91" /><line x1="23" y1="1" x2="1" y2="23" /></>} />,
  Bot: (p) => <Icon {...p} d={<><rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /><line x1="8" y1="16" x2="8" y2="16" /><line x1="16" y1="16" x2="16" y2="16" /></>} />,
  Send: (p) => <Icon {...p} d={<><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></>} />,
  CreditCard: (p) => <Icon {...p} d={<><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></>} />,
  Layout: (p) => <Icon {...p} d={<><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" /></>} />,
  TrendUp: (p) => <Icon {...p} d={<><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>} />,
  Check: (p) => <Icon {...p} d={<polyline points="20 6 9 17 4 12" />} />,
  X: (p) => <Icon {...p} d={<><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>} />,
  Mic: (p) => <Icon {...p} d={<><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" /><path d="M19 10v2a7 7 0 01-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></>} />,
  Bell: (p) => <Icon {...p} d={<><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" /></>} />,
  Settings: (p) => <Icon {...p} d={<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></>} />,
  ChevronRight: (p) => <Icon {...p} d={<polyline points="9 18 15 12 9 6" />} />,
  Star: (p) => <Icon {...p} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  Calendar: (p) => <Icon {...p} d={<><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>} />,
  ArrowLeft: (p) => <Icon {...p} d={<><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></>} />,
  Search: (p) => <Icon {...p} d={<><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>} />,
  MessageSquare: (p) => <Icon {...p} d={<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />} />,
  BarChart: (p) => <Icon {...p} d={<><line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" /></>} />,
  Target: (p) => <Icon {...p} d={<><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></>} />,
  Zap: (p) => <Icon {...p} d={<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />} />,
};

const formatTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
const todayLabel = new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const Badge = ({ status }) => {
  const s = STATUS_MAP[status] || STATUS_MAP.신규상담;
  return <span style={{ background: s.bg, color: s.color, padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>{status}</span>;
};

const ProgressBar = ({ value, color = COLORS.text }) => (
  <div style={{ width: "100%", height: 4, background: COLORS.borderLight, borderRadius: 999, overflow: "hidden" }}>
    <div style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: "100%", background: color, borderRadius: 999, transition: "width .5s ease" }} />
  </div>
);

const StatCard = ({ icon: Ic, label, value, sub }) => (
  <div style={{ background: COLORS.card, borderRadius: 12, padding: 24, border: `1px solid ${COLORS.border}`, flex: 1, minWidth: 200 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: 999, background: COLORS.chipBg, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic size={18} /></div>
      <span style={{ fontSize: 14, color: COLORS.textSecondary }}>{label}</span>
    </div>
    <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em" }}>{value}</div>
    {sub && <div style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 6 }}>{sub}</div>}
  </div>
);

const Toast = ({ message, visible }) => (
  <div style={{ position: "fixed", bottom: 32, right: 32, background: COLORS.text, color: "#fff", padding: "14px 24px", borderRadius: 999, fontSize: 14, fontWeight: 600, zIndex: 9999, transition: "all .3s", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)", pointerEvents: "none", display: "flex", alignItems: "center", gap: 10 }}>
    <Icons.Check size={16} color="#fff" /> {message}
  </div>
);

const EmptyState = ({ title, desc }) => (
  <div style={{ padding: 48, textAlign: "center", color: COLORS.textSecondary }}>
    <div style={{ fontWeight: 700, color: COLORS.text, marginBottom: 8 }}>{title}</div>
    <div style={{ fontSize: 14 }}>{desc}</div>
  </div>
);

const PhoneFrame = ({ children }) => (
  <div style={{ width: 300, minWidth: 300, background: "#000", borderRadius: 36, padding: "12px 8px", boxShadow: "0 20px 60px rgba(0,0,0,.35), inset 0 0 0 2px #333", display: "flex", flexDirection: "column", height: 580 }}>
    <div style={{ display: "flex", justifyContent: "center", padding: "6px 0 8px" }}><div style={{ width: 80, height: 24, background: "#000", borderRadius: 12, border: "1px solid #222" }} /></div>
    <div style={{ flex: 1, background: "#111827", borderRadius: 24, overflow: "hidden", display: "flex", flexDirection: "column" }}>{children}</div>
    <div style={{ display: "flex", justifyContent: "center", padding: "8px 0 2px" }}><div style={{ width: 100, height: 4, background: "#444", borderRadius: 2 }} /></div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [callState, setCallState] = useState("idle");
  const [callTime, setCallTime] = useState(0);
  const [activeKeywords, setActiveKeywords] = useState([]);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [showSMSPreview, setShowSMSPreview] = useState(false);
  const [smsStatus, setSmsStatus] = useState("idle");
  const [showPayment, setShowPayment] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [mobileActions, setMobileActions] = useState([]);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [activityLog, setActivityLog] = useState(["데모가 시작되었습니다."]);
  const [summaryFormats, setSummaryFormats] = useState(BASE_SUMMARY_FORMATS);
  const [selectedFormatId, setSelectedFormatId] = useState("consult-note");
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [promptTitle, setPromptTitle] = useState("학부모 상담 VOC 포맷");
  const [promptRequest, setPromptRequest] = useState("상담 중 나온 불만/요구사항/가격 민감도를 분리해서 요약해 주세요.");
  const [promptReviewMsg, setPromptReviewMsg] = useState("");

  const timersRef = useRef([]);
  const selectedStudent = useMemo(() => students.find((s) => s.id === selectedStudentId) ?? null, [students, selectedStudentId]);
  const isCallActive = callState !== "idle";

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 2500);
  }, []);

  const pushLog = useCallback((msg) => setActivityLog((prev) => [`${formatTime(new Date().getSeconds())} · ${msg}`, ...prev].slice(0, 8)), []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    if (callState !== "calling") return undefined;
    const intervalId = window.setInterval(() => setCallTime((t) => t + 1), 1000);
    return () => window.clearInterval(intervalId);
  }, [callState]);

  const updateStudent = useCallback((studentId, patch) => {
    setStudents((prev) => prev.map((s) => (s.id === studentId ? { ...s, ...patch } : s)));
  }, []);

  const resetCallUi = useCallback(() => {
    clearTimers();
    setCallState("idle");
    setCallTime(0);
    setShowAIPanel(false);
    setShowSMSPreview(false);
    setSmsStatus("idle");
    setActiveKeywords([]);
    setShowPayment(false);
    setPaymentDone(false);
    setMobileActions([]);
  }, [clearTimers]);

  const resetDemo = () => {
    resetCallUi();
    setStudents(INITIAL_STUDENTS);
    setSelectedStudentId(null);
    setQuery("");
    setStatusFilter("전체");
    setActivityLog(["데모가 초기화되었습니다."]);
    setSummaryFormats(BASE_SUMMARY_FORMATS);
    setSelectedFormatId("consult-note");
    setPromptReviewMsg("");
    toast("데모 초기화 완료");
  };

  const startCall = (student) => {
    resetCallUi();
    setSelectedStudentId(student.id);
    setActiveTab("students");
    setCallState("connecting");
    pushLog(`${student.parent} 학부모 통화 연결 시작`);
    timersRef.current.push(window.setTimeout(() => setCallState("calling"), 1200));
  };

  const endCall = () => {
    clearTimers();
    setCallState("analyzing");
    pushLog("통화 종료, AI 분석 시작");
    timersRef.current.push(window.setTimeout(() => { setCallState("complete"); setShowAIPanel(true); pushLog("AI 분석 결과 생성 완료"); }, 1600));
  };

  const confirmSMS = () => {
    if (!selectedStudent || smsStatus !== "idle") return;
    setSmsStatus("sending");
    pushLog("등록 안내 문자 발송 요청");
    timersRef.current.push(window.setTimeout(() => {
      setSmsStatus("sent");
      updateStudent(selectedStudent.id, { status: "등록검토중", lastCall: "방금 전", memo: `${selectedStudent.memo} 등록 안내 문자 발송 완료.` });
      setMobileActions((prev) => [...prev, "AI 상담 요약 완료", "등록 링크 발송 완료", "3일 후 재상담 예약"]);
      pushLog("문자 발송 완료 및 고객 상태 갱신");
      toast("문자 발송 완료");
      timersRef.current.push(window.setTimeout(() => { setShowSMSPreview(false); setSmsStatus("idle"); }, 900));
    }, 1200));
  };

  const completePayment = () => {
    if (!selectedStudent || paymentDone) return;
    setPaymentDone(true);
    updateStudent(selectedStudent.id, { status: "등록완료", score: Math.max(selectedStudent.score, 95), lastCall: "방금 전" });
    setMobileActions((prev) => [...prev, "결제 완료", "상담 상태 등록완료 전환"]);
    pushLog("결제 완료 및 등록 상태 전환");
    toast("결제가 완료되었습니다");
    timersRef.current.push(window.setTimeout(() => { setShowPayment(false); setPaymentDone(false); }, 1000));
  };

  const submitPromptRequest = () => {
    const title = promptTitle.trim() || "사용자 요청 포맷";
    const request = promptRequest.trim();
    if (!request) {
      toast("요청 내용을 입력해 주세요");
      return;
    }
    const newFormat = {
      id: `custom-${Date.now()}`,
      label: title,
      badge: "요청",
      desc: "LG U+ 검토 요청이 접수된 사용자 정의 요약 포맷",
      output: ["요청 포맷 초안", request, "LG U+ 검토 후 정식 포맷으로 반영 예정"]
    };
    setSummaryFormats((prev) => [newFormat, ...prev]);
    setSelectedFormatId(newFormat.id);
    setPromptReviewMsg("LG U+에서 검토 후 반영드리겠습니다.");
    pushLog(`요약 포맷 요청 접수: ${title}`);
    toast("요청 포맷이 리스트에 추가되었습니다");
  };

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const text = `${s.name} ${s.parent} ${s.grade} ${s.phone} ${s.interest} ${s.status}`.toLowerCase();
      const queryMatch = !q || text.includes(q);
      const statusMatch = statusFilter === "전체" || s.status === statusFilter;
      return queryMatch && statusMatch;
    });
  }, [students, query, statusFilter]);

  const conversionRate = useMemo(() => {
    const done = students.filter((s) => s.status === "등록완료").length;
    return ((done / students.length) * 100).toFixed(1);
  }, [students]);

  const sidebarItems = [
    { id: "dashboard", icon: Icons.Home, label: "대시보드" },
    { id: "students", icon: Icons.Users, label: "상담 관리" },
    { id: "analytics", icon: Icons.BarChart, label: "분석" },
    { id: "architecture", icon: Icons.Layout, label: "Architecture" },
    { id: "settings", icon: Icons.Settings, label: "설정" },
  ];

  const Sidebar = () => (
    <aside style={{ width: sidebarCollapsed ? 72 : 240, minWidth: sidebarCollapsed ? 72 : 240, background: COLORS.sidebar, display: "flex", flexDirection: "column", transition: "width .25s, min-width .25s", overflow: "hidden" }}>
      <div onClick={() => setSidebarCollapsed((v) => !v)} style={{ padding: sidebarCollapsed ? "24px 16px" : "24px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #1a1a1a", cursor: "pointer" }}>
        <div style={{ width: 40, height: 40, borderRadius: 999, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icons.Zap size={18} color="#000" /></div>
        {!sidebarCollapsed && <div><div style={{ color: "#fff", fontSize: 16, fontWeight: 800 }}>BizCall Edu</div><div style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 2 }}>AI 상담 CRM Demo</div></div>}
      </div>
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        {sidebarItems.map((item) => { const active = activeTab === item.id; return <button key={item.id} onClick={() => setActiveTab(item.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", margin: "2px 0", borderRadius: 999, border: "none", cursor: "pointer", background: active ? "#fff" : "transparent", color: active ? "#000" : "#fff", fontSize: 14, fontWeight: 600, textAlign: "left" }}><item.icon size={19} />{!sidebarCollapsed && <span>{item.label}</span>}</button>; })}
      </nav>
      <div style={{ padding: 16, borderTop: "1px solid #1a1a1a", display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontSize: 14, fontWeight: 800, flexShrink: 0 }}>최</div>
        {!sidebarCollapsed && <div><div style={{ color: "#fff", fontSize: 14, fontWeight: 600 }}>최원장</div><div style={{ color: COLORS.textMuted, fontSize: 12 }}>admin@academy.com</div></div>}
      </div>
    </aside>
  );

  const TopBar = () => (
    <header style={{ height: 64, background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: COLORS.chipBg, padding: "10px 18px", borderRadius: 999, width: 340 }}>
        <Icons.Search size={16} color={COLORS.textSecondary} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="학생명, 학부모, 과정, 연락처 검색" style={{ border: "none", outline: "none", fontSize: 14, color: COLORS.text, background: "transparent", flex: 1 }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button onClick={() => setShowPromptModal(true)} style={{ border: "none", background: COLORS.text, color: "#fff", borderRadius: 999, padding: "9px 16px", cursor: "pointer", fontWeight: 700 }}>프롬프트 요청하기</button>
        <button onClick={resetDemo} style={{ border: `1px solid ${COLORS.border}`, background: COLORS.card, borderRadius: 999, padding: "9px 16px", cursor: "pointer", fontWeight: 600 }}>데모 초기화</button>
        <button style={{ position: "relative", cursor: "pointer", background: "transparent", border: "none", width: 40, height: 40, borderRadius: "50%" }}><Icons.Bell size={19} /><span style={{ position: "absolute", top: 8, right: 8, width: 8, height: 8, borderRadius: "50%", background: COLORS.danger, border: "2px solid #fff" }} /></button>
        <span style={{ fontSize: 14, color: COLORS.textSecondary }}>{todayLabel}</span>
      </div>
    </header>
  );

  const StudentTable = ({ rows }) => (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead><tr style={{ background: COLORS.bgSection }}>{["학생명", "학년", "관심 과정", "상태", "등록 가능성", "최근 상담", ""].map((h) => <th key={h} style={{ padding: "14px 20px", textAlign: "left", fontWeight: 600, color: COLORS.textSecondary, fontSize: 13, whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((s) => <tr key={s.id} onClick={() => { setSelectedStudentId(s.id); setActiveTab("students"); }} style={{ borderTop: `1px solid ${COLORS.border}`, cursor: "pointer" }}>
          <td style={{ padding: "16px 20px", fontWeight: 700 }}>{s.name}</td><td style={{ padding: "16px 20px", color: COLORS.textSecondary }}>{s.grade}</td><td style={{ padding: "16px 20px" }}>{s.interest}</td><td style={{ padding: "16px 20px" }}><Badge status={s.status} /></td>
          <td style={{ padding: "16px 20px", minWidth: 160 }}>{s.score > 0 ? <div style={{ display: "flex", alignItems: "center", gap: 10 }}><ProgressBar value={s.score} /><span style={{ fontSize: 13, fontWeight: 700, minWidth: 40 }}>{s.score}%</span></div> : <span style={{ color: COLORS.textMuted }}>—</span>}</td>
          <td style={{ padding: "16px 20px", color: COLORS.textSecondary }}>{s.lastCall}</td><td style={{ padding: "16px 20px" }}><Icons.ChevronRight size={16} color={COLORS.textMuted} /></td>
        </tr>)}</tbody>
      </table>
      {rows.length === 0 && <EmptyState title="검색 결과가 없습니다" desc="검색어 또는 상태 필터를 조정해 주세요." />}
    </div>
  );

  const DashboardView = () => (
    <main style={{ padding: 32, overflowY: "auto", flex: 1 }}>
      <div style={{ marginBottom: 32 }}><h1 style={{ fontSize: 36, fontWeight: 800, margin: 0, letterSpacing: "-0.03em" }}>대시보드</h1><p style={{ color: COLORS.textSecondary, fontSize: 16, margin: "8px 0 0" }}>오늘의 상담 현황과 후속 액션을 한눈에 확인하세요</p></div>
      <div style={{ display: "flex", gap: 16, marginBottom: 32, flexWrap: "wrap" }}>
        <StatCard icon={Icons.Phone} label="오늘 상담" value="32건" sub="어제 대비 12% 증가" /><StatCard icon={Icons.TrendUp} label="등록 전환율" value={`${conversionRate}%`} sub="등록완료 기준" /><StatCard icon={Icons.Bot} label="AI 추천 고객" value={`${students.filter((s) => s.score >= 80).length}건`} sub="등록 가능성 80% 이상" /><StatCard icon={Icons.CreditCard} label="예상 매출" value="₩12.4M" sub="목표 대비 87%" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 320px", gap: 16 }}>
        <section style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}><div><h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>실시간 상담 리스트</h3><p style={{ margin: "4px 0 0", fontSize: 14, color: COLORS.textSecondary }}>검색/필터 결과 기준</p></div><button onClick={() => setActiveTab("students")} style={{ background: COLORS.text, color: "#fff", border: "none", padding: "10px 20px", borderRadius: 999, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>전체보기</button></div>
          <StudentTable rows={filteredStudents} />
        </section>
        <section style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: 20 }}>
          <h3 style={{ margin: "0 0 14px", fontSize: 18 }}>액션 로그</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{activityLog.map((log, i) => <div key={i} style={{ fontSize: 13, lineHeight: 1.5, padding: 12, background: COLORS.bgSection, borderRadius: 10 }}>{log}</div>)}</div>
        </section>
      </div>
    </main>
  );

  const StudentDetail = ({ student }) => (
    <aside style={{ width: 380, minWidth: 380, background: COLORS.card, borderLeft: `1px solid ${COLORS.border}`, overflowY: "auto" }}>
      <div style={{ padding: "24px 28px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}><div><h3 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{student.name}</h3><p style={{ margin: "4px 0 0", fontSize: 14, color: COLORS.textSecondary }}>{student.grade} · {student.parent} 학부모</p></div><button onClick={() => setSelectedStudentId(null)} style={{ background: COLORS.chipBg, border: "none", cursor: "pointer", padding: 8, borderRadius: "50%" }}><Icons.X size={16} /></button></div>
      <div style={{ padding: "24px 28px" }}>
        {[{ label: "연락처", value: student.phone }, { label: "관심 과정", value: student.interest }, { label: "상담 상태", value: <Badge status={student.status} /> }, { label: "최근 상담", value: student.lastCall }].map((row) => <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${COLORS.borderLight}` }}><span style={{ fontSize: 14, color: COLORS.textSecondary }}>{row.label}</span><span style={{ fontSize: 14, fontWeight: 600 }}>{row.value}</span></div>)}
        {student.score > 0 && <div style={{ marginTop: 24, padding: 20, background: COLORS.bgSection, borderRadius: 12 }}><div style={{ fontSize: 13, fontWeight: 600, color: COLORS.textSecondary, marginBottom: 8 }}>AI 등록 가능성 분석</div><div style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>{student.score}%</div><ProgressBar value={student.score} /></div>}
        <div style={{ marginTop: 24 }}><div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>상담 메모</div><div style={{ fontSize: 14, color: COLORS.textSecondary, lineHeight: 1.6, padding: 16, background: COLORS.bgSection, borderRadius: 12 }}>{student.memo}</div></div>
        <button onClick={() => startCall(student)} disabled={isCallActive} style={{ width: "100%", marginTop: 28, padding: "16px 0", background: isCallActive ? COLORS.textMuted : COLORS.text, color: "#fff", border: "none", borderRadius: 999, fontSize: 15, fontWeight: 700, cursor: isCallActive ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}><Icons.Phone size={18} /> 전화 걸기</button>
      </div>
    </aside>
  );

  const StudentsView = () => (
    <main style={{ display: "flex", flex: 1, overflow: "hidden" }}>
      <div style={{ padding: 32, overflowY: "auto", flex: 1 }}>
        <div style={{ marginBottom: 24 }}><h1 style={{ fontSize: 36, fontWeight: 800, margin: 0 }}>상담 관리</h1><p style={{ color: COLORS.textSecondary, fontSize: 16, margin: "8px 0 0" }}>학생별 상담 상태와 후속 액션을 관리합니다</p></div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>{["전체", ...Object.keys(STATUS_MAP)].map((s) => <button key={s} onClick={() => setStatusFilter(s)} style={{ border: "none", borderRadius: 999, padding: "9px 14px", cursor: "pointer", fontWeight: 700, background: statusFilter === s ? COLORS.text : COLORS.chipBg, color: statusFilter === s ? "#fff" : COLORS.text }}>{s}</button>)}</div>
        <section style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}><StudentTable rows={filteredStudents} /></section>
      </div>
      {selectedStudent && <StudentDetail student={selectedStudent} />}
    </main>
  );

  const CallView = () => {
    if (!selectedStudent) return null;
    return <div style={{ position: "fixed", inset: 0, zIndex: 900, background: COLORS.bgSection, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "20px 32px", background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 16 }}><button onClick={resetCallUi} disabled={callState === "calling" || callState === "connecting"} style={{ background: COLORS.chipBg, border: "none", padding: "10px 18px", borderRadius: 999, fontWeight: 700, cursor: callState === "calling" || callState === "connecting" ? "not-allowed" : "pointer", opacity: callState === "calling" || callState === "connecting" ? 0.4 : 1 }}><Icons.ArrowLeft size={16} /> 상담 리스트로</button><div><div style={{ fontSize: 18, fontWeight: 800 }}>{selectedStudent.name} <span style={{ fontWeight: 400, color: COLORS.textSecondary, fontSize: 14 }}>({selectedStudent.grade})</span></div><div style={{ fontSize: 13, color: COLORS.textSecondary }}>{selectedStudent.parent} 학부모 · {selectedStudent.phone}</div></div></div>
      <div style={{ flex: 1, display: "flex", gap: 24, padding: 32, overflowY: "auto", justifyContent: showAIPanel ? "flex-start" : "center", alignItems: "flex-start" }}>
        <PhoneFrame>
          {callState === "connecting" && <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, background: "linear-gradient(180deg, #1E3A5F, #0F1729)" }}><Icons.Phone size={32} color="#60A5FA" /><div style={{ color: "#94A3B8", fontSize: 13, marginTop: 20 }}>연결 중...</div><div style={{ color: "#fff", fontSize: 20, fontWeight: 800 }}>{selectedStudent.parent}</div><div style={{ color: "#64748B", fontSize: 13, marginTop: 4 }}>{selectedStudent.phone}</div><div style={{ marginTop: 24, width: 40, height: 40, borderRadius: "50%", border: "3px solid #2563EB", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} /></div>}
          {callState === "calling" && <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "linear-gradient(180deg, #0B1120, #162033)" }}><div style={{ textAlign: "center", padding: "28px 20px 16px" }}><div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#DC262620", padding: "4px 12px", borderRadius: 20, marginBottom: 12 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#EF4444", animation: "pulse 1.5s infinite" }} /><span style={{ color: "#EF4444", fontSize: 12, fontWeight: 700 }}>통화중 · 녹음중</span></div><div style={{ color: "#fff", fontSize: 20, fontWeight: 800 }}>{selectedStudent.parent}</div><div style={{ color: "#64748B", fontSize: 13, marginTop: 4 }}>{selectedStudent.name} 학부모</div><div style={{ color: "#60A5FA", fontSize: 28, fontWeight: 800, marginTop: 12, fontVariantNumeric: "tabular-nums" }}>{formatTime(callTime)}</div></div><div style={{ flex: 1, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: "100%", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 18, padding: 20, textAlign: "center" }}><Icons.Mic size={28} color="#94A3B8" /><div style={{ color: "#E2E8F0", fontSize: 15, fontWeight: 800, marginTop: 12 }}>통화 내용은 실시간 노출하지 않습니다</div><div style={{ color: "#64748B", fontSize: 12, lineHeight: 1.6, marginTop: 8 }}>녹음 및 분석은 백그라운드에서 처리되고, 통화 종료 후 원하는 요약 포맷으로 변환됩니다.</div></div></div><div style={{ padding: "16px 20px 24px", display: "flex", justifyContent: "center" }}><button onClick={endCall} style={{ width: 60, height: 60, borderRadius: "50%", background: "#EF4444", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.PhoneOff size={24} color="#fff" /></button></div></div>}
                    {callState === "analyzing" && <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, background: "linear-gradient(180deg, #0F0B2E, #1A1145)" }}><Icons.Bot size={40} color="#A78BFA" /><div style={{ color: "#A78BFA", fontSize: 15, fontWeight: 800, marginTop: 20 }}>AI 분석 중...</div><div style={{ color: "#64748B", fontSize: 13, textAlign: "center", lineHeight: 1.5, marginTop: 8 }}>통화 내용을 분석하고<br />후속 액션을 생성합니다</div></div>}
          {callState === "complete" && <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#0F172A", overflowY: "auto" }}><div style={{ padding: "20px 18px", textAlign: "center", borderBottom: "1px solid #1E293B" }}><div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#10B98120", padding: "5px 14px", borderRadius: 20 }}><Icons.Check size={14} color="#10B981" /><span style={{ color: "#10B981", fontSize: 13, fontWeight: 700 }}>분석 완료</span></div><div style={{ color: "#fff", fontSize: 17, fontWeight: 800, marginTop: 10 }}>{selectedStudent.parent}</div><div style={{ color: "#64748B", fontSize: 13, marginTop: 2 }}>통화시간 {formatTime(callTime)}</div></div><div style={{ padding: "18px" }}>{mobileActions.length === 0 ? <div style={{ color: "#64748B", fontSize: 13, textAlign: "center", padding: 24 }}>CRM에서 AI 추천 액션을 실행해 주세요</div> : mobileActions.map((a) => <div key={a} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid #1E293B" }}><Icons.Check size={12} color="#10B981" /><span style={{ color: "#E2E8F0", fontSize: 13, fontWeight: 600 }}>{a}</span></div>)}</div></div>}
        </PhoneFrame>
        {showAIPanel && <AIPanel student={selectedStudent} formats={summaryFormats} selectedFormatId={selectedFormatId} setSelectedFormatId={setSelectedFormatId} onSendSms={() => setShowSMSPreview(true)} onPayment={() => setShowPayment(true)} onUpdate={(patch) => updateStudent(selectedStudent.id, patch)} />}
      </div>
    </div>;
  };

  const AIPanel = ({ student, formats, selectedFormatId, setSelectedFormatId, onSendSms, onPayment, onUpdate }) => {
    const recommendedId = recommendSummaryFormat(student);
    const selectedFormat = formats.find((f) => f.id === selectedFormatId) || formats[0];
    return <section style={{ width: 520, minWidth: 520, background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: "hidden", boxShadow: "rgba(0,0,0,0.12) 0px 4px 16px", animation: "fadeInUp .4s ease" }}>
      <div style={{ padding: "24px 28px", background: COLORS.text, color: "#fff" }}><div style={{ display: "flex", alignItems: "center", gap: 12 }}><div style={{ width: 40, height: 40, borderRadius: 999, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Bot size={20} color="#000" /></div><div><div style={{ fontSize: 18, fontWeight: 800 }}>AI 요약 포맷 변환</div><div style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 2 }}>상담 종료 후 원하는 문서 포맷으로 변환합니다</div></div></div></div>
      <div style={{ padding: "24px 28px", maxHeight: 560, overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}><h4 style={{ fontSize: 15, margin: 0 }}>요약 포맷 선택</h4><span style={{ fontSize: 12, color: COLORS.success, background: COLORS.successBg, padding: "4px 10px", borderRadius: 999, fontWeight: 800 }}>맥락 기반 추천 제공</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
          {formats.map((f) => {
            const active = selectedFormatId === f.id;
            const recommended = f.id === recommendedId;
            return <button key={f.id} onClick={() => { setSelectedFormatId(f.id); pushLog(`요약 포맷 선택: ${f.label}`); }} style={{ textAlign: "left", padding: 14, borderRadius: 12, border: `1px solid ${active ? COLORS.text : COLORS.border}`, background: active ? COLORS.text : COLORS.card, color: active ? "#fff" : COLORS.text, cursor: "pointer" }}><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}><strong>{f.label}</strong>{recommended && <span style={{ fontSize: 11, color: active ? "#fff" : COLORS.success, background: active ? "rgba(255,255,255,.16)" : COLORS.successBg, padding: "2px 7px", borderRadius: 999 }}>추천</span>}</div><div style={{ fontSize: 12, color: active ? "#d1d5db" : COLORS.textSecondary, lineHeight: 1.45, marginTop: 6 }}>{f.desc}</div></button>;
          })}
        </div>
        <div style={{ background: COLORS.bgSection, borderRadius: 14, padding: 18, marginBottom: 18 }}><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}><strong>{selectedFormat.label} 변환 결과</strong><span style={{ fontSize: 12, color: COLORS.textSecondary }}>{selectedFormat.badge}</span></div><div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{selectedFormat.output.map((line, i) => <div key={i} style={{ fontSize: 14, lineHeight: 1.55, color: COLORS.textSecondary, background: COLORS.card, borderRadius: 10, padding: "10px 12px" }}>{line}</div>)}</div></div>
        <div style={{ display: "flex", gap: 12, marginBottom: 18 }}><div style={{ flex: 1, background: COLORS.bgSection, borderRadius: 12, padding: "14px 16px" }}><div style={{ fontSize: 12, color: COLORS.textSecondary, fontWeight: 700, marginBottom: 6 }}>등록 가능성</div><div style={{ fontSize: 26, fontWeight: 800 }}>{student.score || 68}%</div></div><div style={{ flex: 1, background: COLORS.bgSection, borderRadius: 12, padding: "14px 16px" }}><div style={{ fontSize: 12, color: COLORS.textSecondary, fontWeight: 700, marginBottom: 6 }}>추천 액션</div><div style={{ fontSize: 15, fontWeight: 800 }}>{student.priceSensitive ? "프로모션 안내" : "등록 전환 유도"}</div></div></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}><button onClick={onSendSms} style={{ padding: "14px", borderRadius: 999, border: "none", background: COLORS.text, color: "#fff", fontWeight: 800, cursor: "pointer" }}><Icons.Send size={16} /> 등록 안내 문자 발송</button><button onClick={onPayment} style={{ padding: "14px", borderRadius: 999, border: `1px solid ${COLORS.border}`, background: COLORS.card, fontWeight: 800, cursor: "pointer" }}><Icons.CreditCard size={16} /> 결제 링크 열기</button><button onClick={() => { onUpdate({ status: "상담완료", lastCall: "방금 전", memo: `${student.memo} ${selectedFormat.label} 포맷으로 요약 저장.` }); toast(`${selectedFormat.label} 포맷으로 저장되었습니다`); }} style={{ padding: "14px", borderRadius: 999, border: `1px solid ${COLORS.border}`, background: COLORS.card, fontWeight: 800, cursor: "pointer" }}><Icons.Check size={16} /> 선택 포맷으로 저장</button></div>
      </div>
    </section>;
  };

  const SMSPreviewModal = () => selectedStudent ? <div onClick={() => smsStatus === "idle" && setShowSMSPreview(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}><div onClick={(e) => e.stopPropagation()} style={{ width: 460, background: COLORS.card, borderRadius: 16, overflow: "hidden", boxShadow: "rgba(0,0,0,0.16) 0px 8px 32px" }}><div style={{ padding: "20px 24px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}><strong>문자 발송 미리보기</strong><button onClick={() => setShowSMSPreview(false)} disabled={smsStatus !== "idle"} style={{ border: "none", borderRadius: "50%", padding: 8, cursor: "pointer" }}><Icons.X size={16} /></button></div><div style={{ padding: 24 }}><div style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 8 }}>수신: {selectedStudent.parent} ({selectedStudent.phone})</div><div style={{ background: COLORS.bgSection, borderRadius: 12, padding: 20, fontSize: 14, lineHeight: 1.8 }}>안녕하세요, ○○학원입니다.<br />오늘 상담드린 {selectedStudent.interest.split(" (")[0]} 안내드립니다.<br /><br />- 월 수강료: 32만원<br />- 수업 구성: 주 3회<br />- 개강일: 5월 20일<br /><br /><span style={{ textDecoration: "underline" }}>https://academy-demo.com/pay/2841</span><br /><br />궁금하신 점은 편하게 연락 주세요.</div><div style={{ display: "flex", gap: 10, marginTop: 20 }}><button onClick={() => setShowSMSPreview(false)} disabled={smsStatus !== "idle"} style={{ flex: 1, padding: 14, border: `1px solid ${COLORS.border}`, borderRadius: 999, background: COLORS.card, fontWeight: 700, cursor: "pointer" }}>취소</button><button onClick={confirmSMS} disabled={smsStatus !== "idle"} style={{ flex: 2, padding: 14, border: "none", borderRadius: 999, background: smsStatus === "sent" ? COLORS.success : COLORS.text, color: "#fff", fontWeight: 800, cursor: smsStatus === "idle" ? "pointer" : "default" }}>{smsStatus === "idle" ? "발송하기" : smsStatus === "sending" ? "메시지허브 API 호출중..." : "발송 완료"}</button></div></div></div></div> : null;


  const PromptRequestModal = () => <div onClick={() => { setShowPromptModal(false); setPromptReviewMsg(""); }} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, backdropFilter: "blur(4px)" }}><div onClick={(e) => e.stopPropagation()} style={{ width: 520, background: COLORS.card, borderRadius: 16, overflow: "hidden", boxShadow: "rgba(0,0,0,0.18) 0px 10px 36px" }}><div style={{ padding: "20px 24px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}><div><strong style={{ fontSize: 18 }}>프롬프트 요청하기</strong><div style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 4 }}>원하는 요약 포맷을 LG U+로 요청합니다</div></div><button onClick={() => { setShowPromptModal(false); setPromptReviewMsg(""); }} style={{ border: "none", borderRadius: "50%", padding: 8, cursor: "pointer" }}><Icons.X size={16} /></button></div><div style={{ padding: 24 }}>{promptReviewMsg ? <div style={{ background: COLORS.successBg, color: COLORS.success, borderRadius: 14, padding: 20, lineHeight: 1.7, fontWeight: 800 }}>{promptReviewMsg}<div style={{ color: COLORS.textSecondary, fontSize: 13, fontWeight: 500, marginTop: 8 }}>요청한 프롬프트는 요약 포맷 리스트에 추가되었습니다.</div><button onClick={() => { setShowPromptModal(false); setPromptReviewMsg(""); }} style={{ marginTop: 18, width: "100%", padding: 14, border: "none", borderRadius: 999, background: COLORS.text, color: "#fff", fontWeight: 800, cursor: "pointer" }}>확인</button></div> : <><label style={{ display: "block", fontSize: 13, color: COLORS.textSecondary, marginBottom: 8 }}>포맷명</label><input value={promptTitle} onChange={(e) => setPromptTitle(e.target.value)} style={{ width: "100%", border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14, outline: "none", fontSize: 14, marginBottom: 16 }} placeholder="예: 학부모 상담 VOC 포맷" /><label style={{ display: "block", fontSize: 13, color: COLORS.textSecondary, marginBottom: 8 }}>요청 내용</label><textarea value={promptRequest} onChange={(e) => setPromptRequest(e.target.value)} rows={6} style={{ width: "100%", border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14, outline: "none", fontSize: 14, lineHeight: 1.6, resize: "vertical" }} placeholder="예: 상담 중 나온 불만, 요구사항, 다음 액션을 분리해서 요약해 주세요." /><div style={{ background: COLORS.bgSection, borderRadius: 12, padding: 14, fontSize: 13, color: COLORS.textSecondary, lineHeight: 1.6, marginTop: 14 }}>예시 프롬프트: 상담 내용을 상담일지/주간회의/고객 VOC 형태로 변환하고, 고객이 명시적으로 선택하지 않아도 맥락상 가장 적합한 포맷을 추천해 주세요.</div><div style={{ display: "flex", gap: 10, marginTop: 20 }}><button onClick={() => setShowPromptModal(false)} style={{ flex: 1, padding: 14, border: `1px solid ${COLORS.border}`, borderRadius: 999, background: COLORS.card, fontWeight: 700, cursor: "pointer" }}>취소</button><button onClick={submitPromptRequest} style={{ flex: 2, padding: 14, border: "none", borderRadius: 999, background: COLORS.text, color: "#fff", fontWeight: 800, cursor: "pointer" }}>LG U+로 요청하기</button></div></>}</div></div></div>;

  const PaymentView = () => selectedStudent ? <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 980 }} onClick={() => !paymentDone && setShowPayment(false)}><div onClick={(e) => e.stopPropagation()} style={{ width: 420, background: COLORS.card, borderRadius: 18, padding: 28, boxShadow: "0 12px 40px rgba(0,0,0,.2)" }}><h2 style={{ margin: 0, fontSize: 24 }}>결제 링크</h2><p style={{ margin: "8px 0 20px", color: COLORS.textSecondary }}>{selectedStudent.parent} 학부모 · {selectedStudent.interest}</p><div style={{ background: COLORS.bgSection, borderRadius: 12, padding: 18, display: "flex", justifyContent: "space-between", marginBottom: 20 }}><span>월 수강료</span><strong>₩320,000</strong></div><button onClick={completePayment} style={{ width: "100%", padding: 16, background: paymentDone ? COLORS.success : COLORS.text, color: "#fff", border: "none", borderRadius: 999, fontSize: 16, fontWeight: 800, cursor: "pointer" }}>{paymentDone ? "결제 완료" : "테스트 결제하기"}</button></div></div> : null;

  const AnalyticsView = () => {
    const weekData = [28, 34, 22, 31, 27, 32, 30];
    const maxVal = Math.max(...weekData);
    return <main style={{ padding: 32, overflowY: "auto", flex: 1 }}><h1 style={{ fontSize: 36, fontWeight: 800, margin: 0 }}>분석 대시보드</h1><p style={{ color: COLORS.textSecondary, margin: "8px 0 28px" }}>상담 성과 지표를 한눈에 확인하세요</p><div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 28 }}><StatCard icon={Icons.Target} label="주간 전환율" value={`${conversionRate}%`} sub="등록완료 기준" /><StatCard icon={Icons.Phone} label="주간 상담 수" value="204건" sub="지난주 대비 18% 증가" /><StatCard icon={Icons.Star} label="AI 액션 실행률" value="76.5%" sub="문자/결제/재상담 포함" /></div><section style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: 28 }}><h3 style={{ margin: "0 0 24px", fontSize: 20 }}>주간 상담 현황</h3><div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 200 }}>{weekData.map((v, i) => <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}><span style={{ fontSize: 13, fontWeight: 700 }}>{v}</span><div style={{ width: "100%", height: `${(v / maxVal) * 150}px`, background: COLORS.text, borderRadius: 8 }} /><span style={{ fontSize: 13, color: COLORS.textSecondary }}>{["월", "화", "수", "목", "금", "토", "일"][i]}</span></div>)}</div></section></main>;
  };

  const ArchitectureView = () => <main style={{ padding: 32, overflowY: "auto", flex: 1 }}><h1 style={{ fontSize: 36, fontWeight: 800, margin: 0 }}>System Architecture</h1><p style={{ color: COLORS.textSecondary, margin: "8px 0 28px" }}>데모 기준의 연동 흐름입니다. 실제 구현 시 API 스펙과 보안정책에 맞춰 조정이 필요합니다.</p><div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(180px, 1fr))", gap: 16 }}>{[{ icon: Icons.Layout, title: "Web CRM", desc: "상담 관리 화면" }, { icon: Icons.Phone, title: "BizCall Voice API", desc: "통화·녹음 이벤트" }, { icon: Icons.Bot, title: "AI Analysis", desc: "STT·요약·추천 액션" }, { icon: Icons.Send, title: "Message Hub", desc: "문자 발송" }, { icon: Icons.CreditCard, title: "Payment", desc: "등록/결제 링크" }, { icon: Icons.BarChart, title: "Analytics", desc: "전환·액션 지표" }].map((n) => <div key={n.title} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 22 }}><n.icon size={24} /><h3 style={{ margin: "16px 0 6px" }}>{n.title}</h3><p style={{ color: COLORS.textSecondary, lineHeight: 1.5 }}>{n.desc}</p></div>)}</div></main>;

  const SettingsView = () => <main style={{ padding: 32, overflowY: "auto", flex: 1 }}><h1 style={{ fontSize: 36, fontWeight: 800, margin: 0 }}>설정</h1><p style={{ color: COLORS.textSecondary, margin: "8px 0 28px" }}>API 연동, 알림 설정, 팀 관리</p><section style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: 28 }}><div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{[{ label: "비즈콜 Voice API", status: "연결됨", connected: true }, { label: "비즈콜 문자 API", status: "연결됨", connected: true }, { label: "AI 상담 분석 API", status: "연결됨", connected: true }, { label: "결제 게이트웨이", status: "테스트 모드", connected: false }].map((item) => <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: COLORS.bgSection, borderRadius: 12 }}><span style={{ fontWeight: 700 }}>{item.label}</span><Badge status={item.status} /></div>)}</div></section></main>;

  return <div style={{ display: "flex", height: "100vh", fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Pretendard', 'Apple SD Gothic Neo', Helvetica, Arial, sans-serif", background: COLORS.bg, overflow: "hidden", color: COLORS.text }}>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes fadeInUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}*{box-sizing:border-box}button,input{font-family:inherit}button svg{vertical-align:middle;margin-right:6px}::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:#e2e2e2;border-radius:999px}`}</style>
    <Sidebar />
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}><TopBar /><div style={{ flex: 1, overflow: "hidden", display: "flex" }}>{activeTab === "dashboard" && <DashboardView />}{activeTab === "students" && <StudentsView />}{activeTab === "analytics" && <AnalyticsView />}{activeTab === "architecture" && <ArchitectureView />}{activeTab === "settings" && <SettingsView />}</div></div>
    {isCallActive && <CallView />}
    {showSMSPreview && <SMSPreviewModal />}
    {showPayment && <PaymentView />}
    {showPromptModal && <PromptRequestModal />}
    <Toast message={toastMsg} visible={toastVisible} />
  </div>;
}
