import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "weeky-diary-v1";
const moods = [
  { id: "bright", label: "좋았어요" },
  { id: "calm", label: "괜찮았어요" },
  { id: "plain", label: "그저 그랬어요" },
  { id: "tired", label: "조금 지쳤어요" },
];
const bottomTabs = [
  { id: "all", icon: "▦", label: "전체", ariaLabel: "전체 보기" },
  { id: "plan", icon: "＋", label: "계획", ariaLabel: "계획 세우기" },
  { id: "calendar", icon: "▦", label: "달력", ariaLabel: "달력 전체 보기" },
  { id: "mood", icon: "☺", label: "감정", ariaLabel: "감정 기록" },
];
const weekdays = ["월", "화", "수", "목", "금", "토", "일"];
const defaultQuickItems = ["점심", "커피", "교통", "간식"];
const taskCategories = [
  { id: "class", label: "수업" },
  { id: "assignment", label: "과제" },
  { id: "exam", label: "시험" },
  { id: "part-time", label: "아르바이트" },
  { id: "hobby", label: "취미" },
  { id: "other", label: "기타" },
];
const legacyTaskCategories = [
  { id: "work", label: "일/학업" },
  { id: "life", label: "생활" },
  { id: "health", label: "건강" },
  { id: "growth", label: "성장" },
  { id: "relationship", label: "관계" },
];
const taskEnergies = [
  { id: "low", label: "가벼움" },
  { id: "medium", label: "보통" },
  { id: "high", label: "집중" },
];

function getTaskCategoryLabel(categoryId) {
  return taskCategories.find((category) => category.id === categoryId)?.label
    ?? legacyTaskCategories.find((category) => category.id === categoryId)?.label
    ?? "기타";
}

function CloverIcon({ className, detailColor }) {
  return (
    <svg className={className} viewBox="0 0 400 400" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M200 99c-12 0-21-17-36-35C115 8 37 37 22 107 9 169 52 198 82 206c10 3 10 9 0 12-30 8-73 37-60 99 15 70 93 99 142 43 15-18 24-35 36-58 12 23 21 40 36 58 49 56 127 27 142-43 13-62-30-91-60-99-10-3-10-9 0-12 30-8 73-37 60-99C363 37 285 8 236 64c-15 18-24 35-36 35Z" />
      <g fill="none" stroke={detailColor} strokeLinecap="round" strokeWidth="14">
        <path d="m143 160 31 31m83-31-31 31m-83 49 31-31m83 31-31-31" />
      </g>
    </svg>
  );
}

function MoodFace({ mood, className }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="29" fill={mood.id === "tired" ? "#FFD06A" : "#FFD66F"} />
      {mood.id === "bright" && (
        <>
          <ellipse cx="22" cy="26" rx="2" ry="2.8" fill="#39404A" />
          <ellipse cx="42" cy="26" rx="2" ry="2.8" fill="#39404A" />
          <path d="M21 35c2 9 20 9 22 0-7 2-15 2-22 0Z" fill="#F07F68" stroke="#39404A" strokeLinejoin="round" strokeWidth="2.4" />
          <path d="M27 38h10" stroke="#FFF9E8" strokeLinecap="round" strokeWidth="2" />
          <circle cx="15" cy="35" r="3" fill="#F39B8B" opacity=".8" />
          <circle cx="49" cy="35" r="3" fill="#F39B8B" opacity=".8" />
        </>
      )}
      {mood.id === "calm" && (
        <>
          <ellipse cx="22" cy="27" rx="1.8" ry="2.4" fill="#39404A" />
          <ellipse cx="42" cy="27" rx="1.8" ry="2.4" fill="#39404A" />
          <path d="M26 39c4 2 8 2 12 0" fill="none" stroke="#39404A" strokeLinecap="round" strokeWidth="2.6" />
          <circle cx="15" cy="36" r="2.5" fill="#F39B8B" opacity=".55" />
          <circle cx="49" cy="36" r="2.5" fill="#F39B8B" opacity=".55" />
        </>
      )}
      {mood.id === "plain" && (
        <>
          <ellipse cx="22" cy="27" rx="2.2" ry="3" fill="#39404A" />
          <ellipse cx="42" cy="27" rx="2.2" ry="3" fill="#39404A" />
          <path d="M27 39h10" fill="none" stroke="#39404A" strokeLinecap="round" strokeWidth="2.6" />
        </>
      )}
      {mood.id === "tired" && (
        <>
          <path d="M18 27c2 2 5 2 8 0m12 0c2 2 5 2 8 0" fill="none" stroke="#39404A" strokeLinecap="round" strokeWidth="2.8" />
          <path d="M26 42c4-5 8-5 12 0" fill="none" stroke="#39404A" strokeLinecap="round" strokeWidth="2.8" />
          <path d="M48 34c0 3-2 5-4 7-2-2-4-4-4-7a4 4 0 0 1 8 0Z" fill="#87C8E8" />
        </>
      )}
    </svg>
  );
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromDateKey(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function addDays(value, amount) {
  const date = fromDateKey(value);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

function startOfWeek(value) {
  const date = fromDateKey(value);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return toDateKey(date);
}

function getWeekOfMonth(value) {
  const date = fromDateKey(value);
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1, 12);
  const firstWeekOffset = (firstDay.getDay() + 6) % 7;
  return Math.ceil((date.getDate() + firstWeekOffset) / 7);
}

function startOfMonth(value) {
  const date = fromDateKey(value);
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), 1, 12));
}

function shiftMonth(value, amount) {
  const date = fromDateKey(value);
  return toDateKey(new Date(date.getFullYear(), date.getMonth() + amount, 1, 12));
}

function getMonthDates(value) {
  const firstDay = fromDateKey(startOfMonth(value));
  const firstDate = toDateKey(firstDay);
  const calendarStart = addDays(firstDate, -((firstDay.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, index) => addDays(calendarStart, index));
}

function loadSavedData() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    return {
      tasks: [],
      entries: {},
      expenses: [],
      quickItems: defaultQuickItems,
      weeklyGoals: {},
      mainQuests: {},
    };
  }

  const parsed = JSON.parse(saved);
  const validTasks = Array.isArray(parsed?.tasks)
    && parsed.tasks.every((task) => (
      typeof task.id === "string"
      && typeof task.date === "string"
      && typeof task.title === "string"
      && typeof task.done === "boolean"
      && (task.category === undefined
        || taskCategories.some((category) => category.id === task.category)
        || legacyTaskCategories.some((category) => category.id === task.category))
      && (task.energy === undefined || taskEnergies.some((energy) => energy.id === task.energy))
    ));
  const validEntries = parsed?.entries
    && typeof parsed.entries === "object"
    && !Array.isArray(parsed.entries)
    && Object.values(parsed.entries).every((entry) => (
      typeof entry?.text === "string"
      && typeof entry?.mood === "string"
      && (entry.completed === undefined || typeof entry.completed === "boolean")
    ));
  const validExpenses = parsed?.expenses === undefined
    || (Array.isArray(parsed.expenses) && parsed.expenses.every((expense) => (
      typeof expense.id === "string"
      && typeof expense.date === "string"
      && typeof expense.title === "string"
      && typeof expense.amount === "number"
      && Number.isFinite(expense.amount)
      && expense.amount > 0
    )));
  const validQuickItems = parsed?.quickItems === undefined
    || (Array.isArray(parsed.quickItems)
      && parsed.quickItems.every((item) => typeof item === "string" && item.trim() === item && item.length > 0 && item.length <= 20)
      && new Set(parsed.quickItems).size === parsed.quickItems.length);
  const validWeeklyGoals = parsed?.weeklyGoals === undefined
    || (parsed.weeklyGoals
      && typeof parsed.weeklyGoals === "object"
      && !Array.isArray(parsed.weeklyGoals)
      && Object.values(parsed.weeklyGoals).every((goal) => typeof goal === "string" && goal.length <= 80));
  const validMainQuests = parsed?.mainQuests === undefined
    || (parsed.mainQuests
      && typeof parsed.mainQuests === "object"
      && !Array.isArray(parsed.mainQuests)
      && Object.values(parsed.mainQuests).every((taskId) => typeof taskId === "string"));

  if (!validTasks || !validEntries || !validExpenses || !validQuickItems || !validWeeklyGoals || !validMainQuests) {
    throw new Error("저장된 Weeky 기록을 읽을 수 없습니다.");
  }
  return {
    ...parsed,
    tasks: parsed.tasks.map((task) => ({
      ...task,
      category: task.category ?? "other",
      energy: task.energy ?? "medium",
    })),
    expenses: parsed.expenses ?? [],
    quickItems: parsed.quickItems ?? defaultQuickItems,
    weeklyGoals: parsed.weeklyGoals ?? {},
    mainQuests: parsed.mainQuests ?? {},
  };
}

function App() {
  const today = toDateKey(new Date());
  const [introOpen, setIntroOpen] = useState(true);
  const [viewMode, setViewMode] = useState("desktop");
  const [selectedDate, setSelectedDate] = useState(today);
  const [bottomView, setBottomView] = useState("all");
  const [diaryHistoryOpen, setDiaryHistoryOpen] = useState(false);
  const [data, setData] = useState(loadSavedData);
  const [backupStatus, setBackupStatus] = useState("");
  const [newTask, setNewTask] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("class");
  const [taskCategoryFilter, setTaskCategoryFilter] = useState("all");
  const [newTaskEnergy, setNewTaskEnergy] = useState("medium");
  const [movingTaskId, setMovingTaskId] = useState(null);
  const [taskMoveDate, setTaskMoveDate] = useState("");
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [expandedHistoryDate, setExpandedHistoryDate] = useState(null);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [quickItemTitle, setQuickItemTitle] = useState("");
  const [quickItemFormOpen, setQuickItemFormOpen] = useState(false);
  const [quickItemError, setQuickItemError] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => startOfMonth(today));
  const [recapOpen, setRecapOpen] = useState(false);
  const expenseAmountInput = useRef(null);
  const modalOpen = introOpen || receiptOpen || historyOpen || calendarOpen || recapOpen || movingTaskId !== null;

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (!modalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setReceiptOpen(false);
        setHistoryOpen(false);
        setCalendarOpen(false);
        setWeatherOpen(false);
        setRecapOpen(false);
        setMovingTaskId(null);
      }
    }
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [modalOpen]);

  const weekStart = startOfWeek(selectedDate);
  const weekDates = useMemo(
    () => weekdays.map((_, index) => addDays(weekStart, index)),
    [weekStart],
  );
  const monthDates = useMemo(() => getMonthDates(calendarMonth), [calendarMonth]);
  const weekTasks = data.tasks.filter((task) => weekDates.includes(task.date));
  const weeklyGoal = data.weeklyGoals[weekStart] ?? "";
  const mainQuestId = data.mainQuests[weekStart];
  const mainQuestTask = weekTasks.find((task) => task.id === mainQuestId);
  const weekExpenses = data.expenses.filter((expense) => weekDates.includes(expense.date));
  const weeklyExpenseTotal = weekExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const recordedDays = weekDates.filter((date) => {
    const savedEntry = data.entries[date];
    return Boolean(savedEntry?.mood || savedEntry?.text.trim());
  }).length;
  const weekDayDetails = weekDates.map((date, index) => {
    const dayTasks = data.tasks.filter((task) => task.date === date);
    const dayExpenses = data.expenses.filter((expense) => expense.date === date);
    return {
      date,
      day: weekdays[index],
      tasks: dayTasks.length,
      completed: dayTasks.filter((task) => task.done).length,
      expenses: dayExpenses.reduce((sum, expense) => sum + expense.amount, 0),
      entry: data.entries[date] ?? { text: "", mood: "" },
    };
  });
  const calendarMonthLabel = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
  }).format(fromDateKey(calendarMonth));
  const dateExpenses = data.expenses.filter((expense) => expense.date === selectedDate);
  const totalExpenses = dateExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const calendarMonthKey = calendarMonth.slice(0, 7);
  const calendarMonthTasks = data.tasks.filter((task) => task.date.startsWith(calendarMonthKey));
  const calendarMonthEntries = Object.entries(data.entries).filter(([date, savedEntry]) => (
    date.startsWith(calendarMonthKey) && Boolean(savedEntry.mood || savedEntry.text.trim())
  ));
  const calendarMonthExpenses = data.expenses.filter((expense) => expense.date.startsWith(calendarMonthKey));
  const calendarMonthSpend = calendarMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const expensesByDate = data.expenses.reduce((groups, expense) => {
    if (!groups[expense.date]) groups[expense.date] = [];
    groups[expense.date].push(expense);
    return groups;
  }, {});
  const allExpenseGroups = Object.entries(expensesByDate)
    .sort(([firstDate], [secondDate]) => secondDate.localeCompare(firstDate))
    .map(([date, expenses]) => ({
      date,
      expenses,
      total: expenses.reduce((sum, expense) => sum + expense.amount, 0),
    }));
  const allExpensesTotal = allExpenseGroups.reduce((sum, group) => sum + group.total, 0);
  const completedTasks = weekTasks.filter((task) => task.done).length;
  const completedTasksByDate = data.tasks
    .filter((task) => task.done)
    .reduce((groups, task) => {
      groups[task.date] = [...(groups[task.date] ?? []), task];
      return groups;
    }, {});
  const completedTaskGroups = Object.entries(completedTasksByDate)
    .sort(([firstDate], [secondDate]) => secondDate.localeCompare(firstDate));
  const allCompletedTaskCount = completedTaskGroups.reduce((total, [, tasks]) => total + tasks.length, 0);
  const todayTasks = data.tasks
    .filter((task) => task.date === selectedDate)
    .sort((first, second) => Number(first.done) - Number(second.done));
  const selectedCompletedTasks = todayTasks.filter((task) => task.done);
  const diaryEntries = Object.entries(data.entries)
    .filter(([, savedEntry]) => savedEntry.mood || savedEntry.text.trim())
    .sort(([firstDate], [secondDate]) => secondDate.localeCompare(firstDate));
  const visibleTasks = todayTasks.filter((task) => (
    taskCategoryFilter === "all"
    || task.category === taskCategoryFilter
    || (taskCategoryFilter === "other"
      && (!task.category || legacyTaskCategories.some((category) => category.id === task.category)))
  ));
  const entry = data.entries[selectedDate] ?? { text: "", mood: "" };
  const selectedMood = moods.find((mood) => mood.id === entry.mood);
  const hasSelectedDiaryRecord = Boolean(entry.mood || entry.text.trim());
  const selectedDateObject = fromDateKey(selectedDate);
  const shortcutDateLabel = selectedDate === today
    ? "오늘"
    : `${selectedDateObject.getMonth() + 1}/${selectedDateObject.getDate()}`;
  const moodShortcutStatus = entry.completed
    ? "기록 완료"
    : selectedMood?.label ?? (entry.text.trim() ? "한 줄 기록 작성 중" : "아직 기록 전");
  const movingTask = data.tasks.find((task) => task.id === movingTaskId);
  const taskMoveWeekStart = movingTask ? startOfWeek(addDays(movingTask.date, 7)) : "";
  const taskMoveWeekEnd = taskMoveWeekStart ? addDays(taskMoveWeekStart, 6) : "";
  const dateHeading = new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(selectedDateObject);
  const weekStartDate = fromDateKey(weekStart);
  const weekOfMonth = getWeekOfMonth(weekStart);
  const weekEndDate = fromDateKey(weekDates[6]);
  const weekDayRangeLabel = weekStartDate.getMonth() === weekEndDate.getMonth()
    ? `${weekStartDate.getDate()}일 — ${weekEndDate.getDate()}일`
    : `${weekStartDate.getMonth() + 1}/${weekStartDate.getDate()}일 — ${weekEndDate.getMonth() + 1}/${weekEndDate.getDate()}일`;
  const startMonth = fromDateKey(weekStart).getMonth() + 1;
  const endDate = weekEndDate;
  const weekLabel = startMonth === endDate.getMonth() + 1
    ? `${startMonth}월 ${fromDateKey(weekStart).getDate()}일 — ${endDate.getDate()}일`
    : `${startMonth}월 ${fromDateKey(weekStart).getDate()}일 — ${endDate.getMonth() + 1}월 ${endDate.getDate()}일`;

  function addTask(event) {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;

    setData((current) => ({
      ...current,
      tasks: [...current.tasks, {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        date: selectedDate,
        title,
        done: false,
        category: newTaskCategory,
        energy: newTaskEnergy,
      }],
    }));
    setNewTask("");
  }

  function selectTaskCategory(categoryId) {
    setTaskCategoryFilter(categoryId);
    if (categoryId !== "all") setNewTaskCategory(categoryId);
  }

  function updateNewTaskCategory(categoryId) {
    setNewTaskCategory(categoryId);
    if (taskCategoryFilter !== "all") setTaskCategoryFilter(categoryId);
  }

  function updateWeeklyGoal(goal) {
    setData((current) => {
      const weeklyGoals = { ...current.weeklyGoals };
      if (goal.trim()) weeklyGoals[weekStart] = goal;
      else delete weeklyGoals[weekStart];
      return { ...current, weeklyGoals };
    });
  }

  function toggleMainQuest(taskId) {
    setData((current) => {
      const mainQuests = { ...current.mainQuests };
      if (mainQuests[weekStart] === taskId) delete mainQuests[weekStart];
      else mainQuests[weekStart] = taskId;
      return { ...current, mainQuests };
    });
  }

  function toggleTask(taskId) {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) => (
        task.id === taskId ? { ...task, done: !task.done } : task
      )),
    }));
  }

  function startEditingTask(task) {
    setEditingTaskId(task.id);
    setEditingTaskTitle(task.title);
  }

  function cancelEditingTask() {
    setEditingTaskId(null);
    setEditingTaskTitle("");
  }

  function saveTaskEdit(event, taskId) {
    event.preventDefault();
    const title = editingTaskTitle.trim();
    if (!title) return;

    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) => (
        task.id === taskId ? { ...task, title } : task
      )),
    }));
    cancelEditingTask();
  }

  function removeTask(taskId) {
    setData((current) => ({
      ...current,
      tasks: current.tasks.filter((task) => task.id !== taskId),
      mainQuests: Object.fromEntries(
        Object.entries(current.mainQuests).filter(([, questId]) => questId !== taskId),
      ),
    }));
  }

  function openTaskMoveDialog(task) {
    setTaskMoveDate(addDays(task.date, 7));
    setMovingTaskId(task.id);
  }

  function moveTaskToSelectedDate(event) {
    event.preventDefault();
    if (
      !movingTask
      || movingTask.done
      || taskMoveDate < taskMoveWeekStart
      || taskMoveDate > taskMoveWeekEnd
    ) return;

    setData((current) => {
      const mainQuests = { ...current.mainQuests };
      const previousWeek = startOfWeek(movingTask.date);
      const nextWeek = startOfWeek(taskMoveDate);
      if (mainQuests[previousWeek] === movingTask.id) {
        delete mainQuests[previousWeek];
        if (!mainQuests[nextWeek]) mainQuests[nextWeek] = movingTask.id;
      }
      return {
        ...current,
        tasks: current.tasks.map((task) => (
          task.id === movingTask.id && !task.done
            ? { ...task, date: taskMoveDate }
            : task
        )),
        mainQuests,
      };
    });
    setMovingTaskId(null);
    setTaskMoveDate("");
  }

  function addExpense(event) {
    event.preventDefault();
    const title = expenseTitle.trim();
    const amount = Number(expenseAmount);
    if (!title || !Number.isFinite(amount) || amount <= 0) return;

    setData((current) => ({
      ...current,
      expenses: [...current.expenses, {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        date: selectedDate,
        title,
        amount,
      }],
    }));
    setExpenseTitle("");
    setExpenseAmount("");
  }

  function selectQuickExpense(title) {
    setExpenseTitle(title);
    setExpenseAmount("");
    expenseAmountInput.current?.focus();
  }

  function addQuickItem() {
    const title = quickItemTitle.trim();
    if (!title) return;
    if (data.quickItems.some((item) => item.toLocaleLowerCase("ko-KR") === title.toLocaleLowerCase("ko-KR"))) {
      setQuickItemError("이미 등록된 빠른 항목이에요.");
      return;
    }

    setData((current) => ({
      ...current,
      quickItems: [...current.quickItems, title],
    }));
    setQuickItemTitle("");
    setQuickItemError("");
    setQuickItemFormOpen(false);
  }

  function removeQuickItem(title) {
    setData((current) => ({
      ...current,
      quickItems: current.quickItems.filter((item) => item !== title),
    }));
  }

  function removeExpense(expenseId) {
    setData((current) => ({
      ...current,
      expenses: current.expenses.filter((expense) => expense.id !== expenseId),
    }));
  }

  function updateEntry(changes) {
    const changedContent = changes.mood !== undefined || changes.text !== undefined;
    setData((current) => ({
      ...current,
      entries: {
        ...current.entries,
        [selectedDate]: {
          ...(current.entries[selectedDate] ?? { text: "", mood: "" }),
          ...changes,
          ...(changedContent ? { completed: false } : {}),
        },
      },
    }));
  }

  function completeEntry() {
    if (!entry.mood && !entry.text.trim()) return;
    updateEntry({ completed: true });
  }

  function downloadBackup() {
    const backup = {
      format: "weeky-diary-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
    };
    const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `weeky-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBackupStatus("기록 백업 파일을 다운로드했어요.");
  }

  function removeDiaryRecord(date) {
    const recordDate = new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(fromDateKey(date));
    if (!window.confirm(`${recordDate} 기록을 삭제할까요?\n삭제한 기록은 복구할 수 없어요.`)) return;

    setData((current) => {
      const entries = { ...current.entries };
      delete entries[date];
      return { ...current, entries };
    });
  }

  function selectBottomView(view) {
    if (view === "calendar") setCalendarMonth(startOfMonth(selectedDate));
    setBottomView(view);
    document.getElementById("home")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openDiaryRecord(date) {
    setSelectedDate(date);
    setBottomView("mood");
    setDiaryHistoryOpen(false);
  }

  function changeWeek(amount) {
    setSelectedDate((current) => addDays(current, amount * 7));
  }

  function openCalendar() {
    setCalendarMonth(startOfMonth(selectedDate));
    setCalendarOpen(true);
  }

  function startApp() {
    setIntroOpen(false);
  }

  return (
    <div className={`app-shell${viewMode === "mobile" ? " mobile-preview" : ""}`}>
      {introOpen && (
        <div className="intro-overlay">
          <section className="intro-dialog" role="dialog" aria-modal="true" aria-label="Weeky 시작 화면">
            <span className="intro-mark" aria-hidden="true">
              <CloverIcon detailColor="#d6eaff" />
            </span>
            <h1 className="intro-title">Weeky</h1>
            <p className="intro-copy">오늘 하루를 간단하게 정리하기</p>
            <button className="intro-start" type="button" autoFocus onClick={startApp}>
              시작하기 <span aria-hidden="true">→</span>
            </button>
          </section>
        </div>
      )}
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Weeky 홈">
          <span className="brand-mark" aria-hidden="true"><CloverIcon className="brand-clover" detailColor="var(--blue)" /></span>
          <span className="brand-name">weeky<span>diary</span></span>
        </a>
        <div className="topbar-right">
          <div className="view-switch" role="group" aria-label="화면 보기 방식">
            <button
              className={viewMode === "desktop" ? "active" : ""}
              type="button"
              aria-pressed={viewMode === "desktop"}
              onClick={() => setViewMode("desktop")}
            >
              원래대로
            </button>
            <button
              className={viewMode === "mobile" ? "active" : ""}
              type="button"
              aria-pressed={viewMode === "mobile"}
              onClick={() => setViewMode("mobile")}
            >
              모바일 앱
            </button>
          </div>
          <span className="save-status"><span aria-hidden="true" /> 자동 저장</span>
          <button className="calendar-button" type="button" aria-label="달력 열기" onClick={openCalendar}>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="3" y="4.5" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.4" />
              <path d="M6.5 2.8v3.4m7-3.4v3.4M3.5 8h13" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
            </svg>
            달력
          </button>
          <button
            className="finish-button"
            type="button"
            aria-label="오늘 마무리, 사용 내역 영수증 열기"
            onClick={() => {
              setHistoryOpen(false);
              setReceiptOpen(true);
            }}
          >
            <svg className="finish-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 3.25h10v13.5L12.5 15.2 10 16.75 7.5 15.2 5 16.75V3.25Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
              <path d="M7.5 7h5m-5 3h5m-5 3h2.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.2" />
            </svg>
            <span className="finish-button-copy">
              <strong>오늘 마무리</strong>
              <small>사용 내역 확인</small>
            </span>
            <span className="finish-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </header>

      <main id="home">
        <section className="welcome">
          <p className="eyebrow"><span className="welcome-clover" aria-hidden="true"><CloverIcon detailColor="#f7f7f2" /></span> YOUR WEEK, AT YOUR OWN PACE</p>
          <h1>계획하고, <em>기록하는 한 주.</em></h1>
          <p className="welcome-copy">
            계획은 가볍게, 하루의 마음은 짧게.
            <br className="desktop-break" /> 작은 기록이면 충분해요.
          </p>
        </section>

        {bottomView === "all" && (
          <nav className="overview-shortcuts" aria-label="전체 화면 바로가기">
            {[
              { id: "plan", icon: "＋", label: "계획", detail: `${shortcutDateLabel} · ${todayTasks.length}개 계획` },
              { id: "calendar", icon: "▦", label: "달력", detail: calendarMonthLabel },
              { id: "done", icon: "✓", label: "완료", detail: `${allCompletedTaskCount}개 완료` },
              { id: "mood", icon: "☺", label: "감정", detail: moodShortcutStatus },
            ].map((shortcut) => (
              <button
                className="overview-shortcut"
                type="button"
                key={shortcut.id}
                aria-label={`${shortcut.label}, ${shortcut.detail}`}
                onClick={() => selectBottomView(shortcut.id)}
              >
                <span className="overview-shortcut-icon" aria-hidden="true">{shortcut.icon}</span>
                <strong>{shortcut.label}</strong>
                <small>{shortcut.detail}</small>
                <span className="overview-shortcut-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </nav>
        )}

        <section className={`workspace view-${bottomView}`} aria-label="주간 계획과 하루 기록">
          <article className="plan-card">
            <div className="card-heading">
              <div>
                <p className="eyebrow">MY WEEKLY PLAN</p>
                <h2>이번 주 할 일</h2>
              </div>
              <div className="progress-summary" aria-label={`이번 주 할 일 ${completedTasks}개 완료, 전체 ${weekTasks.length}개`}>
                <span>{completedTasks}<i> / {weekTasks.length}</i></span>
                <small>완료</small>
              </div>
            </div>

            <div className="week-controls">
              <button type="button" className="week-arrow" onClick={() => changeWeek(-1)} aria-label="이전 주">‹</button>
              <div
                className="week-period"
                aria-label={`${weekStartDate.getFullYear()}년 ${weekStartDate.getMonth() + 1}월 ${weekOfMonth}주차 ${weekDayRangeLabel}`}
              >
                <span className="week-period-year">{weekStartDate.getFullYear()}년</span>
                <span className="week-period-month">{weekStartDate.getMonth() + 1}월</span>
                <span className="week-period-days">
                  <strong>{weekOfMonth}주차</strong>
                  <small>{weekDayRangeLabel}</small>
                </span>
              </div>
              <button type="button" className="week-arrow" onClick={() => changeWeek(1)} aria-label="다음 주">›</button>
            </div>

            <label className="weekly-goal" htmlFor="weekly-goal">
              <span>이번 주 목표</span>
              <input
                id="weekly-goal"
                value={weeklyGoal}
                onChange={(event) => updateWeeklyGoal(event.target.value)}
                placeholder="이번 주에 이루고 싶은 작은 목표"
                maxLength={80}
              />
            </label>

            <div className="week-strip" aria-label="요일 선택">
              {weekDates.map((date, index) => {
                const dayTasks = data.tasks.filter((task) => task.date === date);
                const dayDone = dayTasks.length > 0 && dayTasks.every((task) => task.done);
                const dayHasCompleted = dayTasks.some((task) => task.done);
                const isToday = date === today;
                return (
                  <button
                    className={`day-button${date === selectedDate ? " selected" : ""}${isToday ? " is-today" : ""}`}
                    key={date}
                    type="button"
                    aria-label={`${weekdays[index]} ${fromDateKey(date).getMonth() + 1}월 ${fromDateKey(date).getDate()}일${dayHasCompleted ? ", 완료한 계획 있음" : ""}`}
                    aria-pressed={date === selectedDate}
                    onClick={() => setSelectedDate(date)}
                  >
                    <span className="day-name">{weekdays[index]}</span>
                    <span className="day-number">{fromDateKey(date).getDate()}</span>
                    <span className={`day-dot${dayHasCompleted ? " has-completed" : dayTasks.length ? " has-tasks" : ""}${dayDone ? " all-done" : ""}`} aria-hidden="true">
                      {dayHasCompleted ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={`main-quest-slot${mainQuestTask ? " has-quest" : ""}`}>
              <span className="main-quest-label">이번 주 메인 퀘스트</span>
              <strong>{mainQuestTask?.title ?? "할 일 옆 별표를 눌러 하나를 정해 보세요"}</strong>
            </div>

            <div className="week-progress" aria-label={`주간 계획 ${weekTasks.length === 0 ? 0 : Math.round((completedTasks / weekTasks.length) * 100)}% 완료`}>
              <span style={{ width: `${weekTasks.length === 0 ? 0 : (completedTasks / weekTasks.length) * 100}%` }} />
            </div>
            <div className="task-section-heading">
              <h3>{selectedDate === today ? "오늘의 작은 계획" : `${weekdays[(selectedDateObject.getDay() + 6) % 7]}요일의 계획`}</h3>
              <span>{visibleTasks.length}개</span>
            </div>

            <div className="task-category-filters" role="group" aria-label="할 일 분야별 보기">
              <button
                className={taskCategoryFilter === "all" ? "selected" : ""}
                type="button"
                aria-pressed={taskCategoryFilter === "all"}
                onClick={() => selectTaskCategory("all")}
              ><span>전체</span><small>{todayTasks.length}</small></button>
              {taskCategories.map((category) => {
                const count = todayTasks.filter((task) => (
                  task.category === category.id
                  || (category.id === "other"
                    && (!task.category || legacyTaskCategories.some((legacy) => legacy.id === task.category)))
                )).length;
                return (
                  <button
                    className={taskCategoryFilter === category.id ? "selected" : ""}
                    type="button"
                    key={category.id}
                    aria-pressed={taskCategoryFilter === category.id}
                    onClick={() => selectTaskCategory(category.id)}
                  ><span>{category.label}</span><small>{count}</small></button>
                );
              })}
            </div>

            <form className="task-form" onSubmit={addTask}>
              <label className="visually-hidden" htmlFor="new-task">할 일 추가</label>
              <div className="task-form-row">
                <input
                  id="new-task"
                  value={newTask}
                  onChange={(event) => setNewTask(event.target.value)}
                  placeholder="해야 할 일을 한 줄로 적어보세요"
                  maxLength={80}
                />
                <button type="submit" aria-label="할 일 추가" disabled={!newTask.trim()}>+</button>
              </div>
              <div className="task-form-options">
                <label>
                  카테고리
                  <select value={newTaskCategory} onChange={(event) => updateNewTaskCategory(event.target.value)}>
                    {taskCategories.map((category) => <option value={category.id} key={category.id}>{category.label}</option>)}
                  </select>
                </label>
                <label>
                  필요 에너지
                  <select value={newTaskEnergy} onChange={(event) => setNewTaskEnergy(event.target.value)}>
                    {taskEnergies.map((energy) => <option value={energy.id} key={energy.id}>{energy.label}</option>)}
                  </select>
                </label>
              </div>
            </form>

            {visibleTasks.length > 0 ? (
              <ul className="task-list">
                {visibleTasks.map((task) => {
                  const isMainQuest = mainQuestId === task.id;
                  return (
                    <li className={`task-item${task.done ? " is-done" : ""}`} key={task.id}>
                      {editingTaskId === task.id ? (
                        <form className="task-edit-form" onSubmit={(event) => saveTaskEdit(event, task.id)}>
                          <label className="visually-hidden" htmlFor={`task-edit-${task.id}`}>할 일 수정</label>
                          <input
                            autoFocus
                            id={`task-edit-${task.id}`}
                            value={editingTaskTitle}
                            onChange={(event) => setEditingTaskTitle(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Escape") cancelEditingTask();
                            }}
                          />
                          <button type="submit" disabled={!editingTaskTitle.trim()}>저장</button>
                          <button type="button" onClick={cancelEditingTask}>취소</button>
                        </form>
                      ) : (
                        <>
                          <label className="task-label">
                            <input
                              type="checkbox"
                              checked={task.done}
                              onChange={() => toggleTask(task.id)}
                            />
                            <span className="custom-check" aria-hidden="true">{task.done ? "✓" : ""}</span>
                            <span className="task-copy">
                              <span className="task-title">{task.title}</span>
                              <span className="task-metadata">
                                <span className={`task-tag category-${task.category}`}>
                                  {getTaskCategoryLabel(task.category)}
                                </span>
                                <span className={`task-tag energy-${task.energy}`}>
                                  {taskEnergies.find((energy) => energy.id === task.energy)?.label ?? "보통"}
                                </span>
                              </span>
                            </span>
                          </label>
                          <div className="task-actions">
                            <button
                              className={`main-quest-toggle${isMainQuest ? " selected" : ""}`}
                              type="button"
                              aria-label={isMainQuest ? `${task.title} 메인 퀘스트 해제` : `${task.title} 메인 퀘스트 지정`}
                              aria-pressed={isMainQuest}
                              onClick={() => toggleMainQuest(task.id)}
                            >★</button>
                            {!task.done && (
                              <button
                                className="move-task"
                                type="button"
                                aria-label={`${task.title} 다음 주로 옮기기`}
                                onClick={() => openTaskMoveDialog(task)}
                              >다음 주로</button>
                            )}
                            <button
                              className="edit-task"
                              type="button"
                              aria-label={`${task.title} 수정`}
                              onClick={() => startEditingTask(task)}
                            >수정</button>
                            <button
                              className="remove-task"
                              type="button"
                              aria-label={`${task.title} 삭제`}
                              onClick={() => removeTask(task.id)}
                            >×</button>
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="empty-tasks">
                <span className="empty-sparkle" aria-hidden="true"><CloverIcon detailColor="#fffefa" /></span>
                <p>{todayTasks.length === 0 ? "아직 적은 계획이 없어요." : `${getTaskCategoryLabel(taskCategoryFilter)} 분야에 할 일이 없어요.`}</p>
                <span>{todayTasks.length === 0 ? "작은 일 하나부터 시작해 볼까요?" : "이 분야에 할 일을 추가해 보세요."}</span>
              </div>
            )}

            <p className="plan-footnote"><span aria-hidden="true">↳</span> 다 못 해도 괜찮아요. 내 속도대로 하면 돼요.</p>
            <button className="weekly-recap-button" type="button" onClick={() => setRecapOpen(true)}>
              이번 주 돌아보기 <span aria-hidden="true">→</span>
            </button>
          </article>

          <article className="completed-card">
            <div className="completed-heading">
              <div>
                <p className="eyebrow">YOUR COMPLETED PLANS</p>
                <h2>완료한 일정</h2>
                <p>체크해 둔 계획을 날짜별로 모아봤어요.</p>
              </div>
              <span className="completed-total">{allCompletedTaskCount}개</span>
            </div>
            {completedTaskGroups.length > 0 && (
              <ul className="completed-groups">
                {completedTaskGroups.map(([date, tasks]) => {
                  const dateLabel = new Intl.DateTimeFormat("ko-KR", {
                    month: "long",
                    day: "numeric",
                    weekday: "long",
                  }).format(fromDateKey(date));
                  return (
                    <li className="completed-group" key={date}>
                      <h3>{dateLabel}</h3>
                      <ul>
                        {tasks.map((task) => (
                          <li key={task.id}>
                            <button
                              className="completed-task-link"
                              type="button"
                              aria-label={`${dateLabel}, ${task.title}, 계획 화면에서 보기`}
                              onClick={() => {
                                setSelectedDate(date);
                                setBottomView("plan");
                              }}
                            >
                              <span className="completed-check" aria-hidden="true">✓</span>
                              <span>{task.title}</span>
                              <small>{getTaskCategoryLabel(task.category)}</small>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            )}
          </article>

          <article className="calendar-overview-card">
            <div className="calendar-overview-heading">
              <div>
                <p className="eyebrow">YOUR MONTH AT A GLANCE</p>
                <h2>{calendarMonthLabel}</h2>
                <p>날짜를 누르면 그날의 기록을 볼 수 있어요.</p>
              </div>
              <div className="calendar-overview-controls">
                <button type="button" aria-label="이전 달" onClick={() => setCalendarMonth((month) => shiftMonth(month, -1))}>‹</button>
                <button type="button" aria-label="다음 달" onClick={() => setCalendarMonth((month) => shiftMonth(month, 1))}>›</button>
              </div>
            </div>

            <div className="calendar-month-stats">
              <div><span>계획</span><strong>{calendarMonthTasks.length}개</strong></div>
              <div><span>감정 기록</span><strong>{calendarMonthEntries.length}일</strong></div>
              <div><span>완료 일정</span><strong>{calendarMonthTasks.filter((task) => task.done).length}개</strong></div>
              <div><span>이번 달 지출</span><strong>{calendarMonthSpend.toLocaleString("ko-KR")}원</strong></div>
            </div>

            <div className="calendar-overview-weekdays" aria-hidden="true">
              {weekdays.map((day) => <span key={day}>{day}</span>)}
            </div>
            <div className="calendar-overview-grid">
              {monthDates.map((date) => {
                const dateTasks = data.tasks.filter((task) => task.date === date);
                const dateCompletedCount = dateTasks.filter((task) => task.done).length;
                const dateEntry = data.entries[date] ?? { text: "", mood: "" };
                const hasDiaryRecord = Boolean(dateEntry.mood || dateEntry.text.trim());
                const dateSpend = data.expenses
                  .filter((expense) => expense.date === date)
                  .reduce((sum, expense) => sum + expense.amount, 0);
                const dateLabel = new Intl.DateTimeFormat("ko-KR", { dateStyle: "full" })
                  .format(fromDateKey(date));
                const isOutsideMonth = date.slice(0, 7) !== calendarMonthKey;
                return (
                  <button
                    className={`overview-calendar-day${isOutsideMonth ? " outside-month" : ""}${date === selectedDate ? " selected" : ""}${date === today ? " is-today" : ""}`}
                    key={date}
                    type="button"
                    aria-label={`${dateLabel}${dateTasks.length ? `, 계획 ${dateTasks.length}개` : ""}${dateCompletedCount ? `, 완료 ${dateCompletedCount}개` : ""}${hasDiaryRecord ? ", 감정 기록 있음" : ""}${dateSpend ? `, 지출 ${dateSpend.toLocaleString("ko-KR")}원` : ""}`}
                    aria-pressed={date === selectedDate}
                    onClick={() => {
                      setSelectedDate(date);
                      if (isOutsideMonth) setCalendarMonth(startOfMonth(date));
                    }}
                  >
                    <span className="overview-calendar-number">{fromDateKey(date).getDate()}</span>
                    <span className="overview-calendar-markers" aria-hidden="true">
                      {dateTasks.length > 0 && <i className="plan" />}
                      {hasDiaryRecord && <i className="mood" />}
                      {dateCompletedCount > 0 && <i className="completed">✓</i>}
                      {dateSpend > 0 && <i className="expense" />}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="calendar-overview-legend" aria-label="달력 표시">
              <span><i className="plan" /> 계획</span>
              <span><i className="mood" /> 감정 기록</span>
              <span><i className="completed">✓</i> 완료</span>
              <span><i className="expense" /> 지출</span>
            </div>

            <section className="calendar-selected-details" aria-label={`${dateHeading} 요약`}>
              <div className="calendar-selected-heading">
                <div>
                  <p className="eyebrow">SELECTED DAY</p>
                  <h3>{dateHeading}</h3>
                </div>
                <span>{todayTasks.length}개 계획</span>
              </div>
              <div className="calendar-detail-grid">
                <section className="calendar-detail-card">
                  <h4>계획 세우기 <span>{todayTasks.length}개</span></h4>
                  {todayTasks.length ? (
                    <ul>
                      {todayTasks.map((task) => (
                        <li className={task.done ? "is-completed" : ""} key={task.id}>
                          <span aria-hidden="true">{task.done ? "✓" : "·"}</span>
                          {task.title}
                        </li>
                      ))}
                    </ul>
                  ) : <p>계획이 아직 없어요.</p>}
                </section>
                <section className="calendar-detail-card">
                  <h4>완료 일정 <span>{selectedCompletedTasks.length}개</span></h4>
                  {selectedCompletedTasks.length ? (
                    <ul>
                      {selectedCompletedTasks.map((task) => <li key={task.id}><span aria-hidden="true">✓</span>{task.title}</li>)}
                    </ul>
                  ) : <p>완료한 일정이 아직 없어요.</p>}
                </section>
                <section className="calendar-detail-card">
                  <h4>감정 기록</h4>
                  {selectedMood && (
                    <div className="calendar-mood-summary">
                      <MoodFace mood={selectedMood} className="calendar-mood-face" />
                      <strong>{selectedMood.label}</strong>
                      <small>{entry.completed ? "완료" : "작성 중"}</small>
                    </div>
                  )}
                  <p>{entry.text || (selectedMood ? "한 줄 기록은 없어요." : "감정 기록이 아직 없어요.")}</p>
                  <div className="calendar-diary-actions">
                    <button type="button" onClick={() => selectBottomView("mood")}>
                      {hasSelectedDiaryRecord ? "기록 보기 · 수정" : "감정 기록하기"} →
                    </button>
                    {hasSelectedDiaryRecord && (
                      <button
                        className="calendar-diary-delete"
                        type="button"
                        aria-label={`${dateHeading} 감정 기록 삭제`}
                        onClick={() => removeDiaryRecord(selectedDate)}
                      >
                        삭제
                      </button>
                    )}
                  </div>
                </section>
                <section className="calendar-detail-card">
                  <h4>지출 내역 <span>{dateExpenses.length}건</span></h4>
                  <strong className="calendar-spend-total">{totalExpenses.toLocaleString("ko-KR")}원</strong>
                  {dateExpenses.length ? (
                    <ul>
                      {dateExpenses.map((expense) => (
                        <li key={expense.id}>
                          <span>{expense.title}</span>
                          <small>{expense.amount.toLocaleString("ko-KR")}원</small>
                        </li>
                      ))}
                    </ul>
                  ) : <p>지출 내역이 없어요.</p>}
                </section>
              </div>
            </section>
          </article>

          <article className="diary-card">
            <div className="diary-topline">
              <p className="eyebrow">A LITTLE DAILY NOTE</p>
              <span className="diary-sparkle" aria-hidden="true"><CloverIcon detailColor="#fbfcf8" /></span>
            </div>
            <h2>{selectedDate === today ? "오늘은 어땠나요?" : "이날은 어땠나요?"}</h2>
            <label className="diary-date-picker" htmlFor="diary-date-picker">
              기록할 날짜
              <input
                id="diary-date-picker"
                type="date"
                value={selectedDate}
                onChange={(event) => {
                  if (event.target.value) setSelectedDate(event.target.value);
                }}
              />
            </label>
            <p className="diary-date">{dateHeading}</p>
            <p className="diary-hint">기분 하나, 문장 하나면 충분해요.</p>

            <fieldset className="mood-picker">
              <legend>{selectedDate === today ? "오늘의 기분" : "그날의 기분"}</legend>
              <div className="mood-options">
                {moods.map((mood) => (
                  <button
                    className={`mood-option${entry.mood === mood.id ? " chosen" : ""}`}
                    type="button"
                    key={mood.id}
                    aria-pressed={entry.mood === mood.id}
                    onClick={() => updateEntry({ mood: entry.mood === mood.id ? "" : mood.id })}
                  >
                    <MoodFace mood={mood} className="mood-face" />
                    <span>{mood.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="note-label" htmlFor="daily-note">한 줄 기록 <span>선택이에요</span></label>
            <textarea
              id="daily-note"
              value={entry.text}
              onChange={(event) => updateEntry({ text: event.target.value })}
              placeholder="기억하고 싶은 순간을 가볍게 적어보세요."
              maxLength={240}
              rows={4}
            />
            <div className="note-footer">
              <span>{entry.text.length} / 240</span>
              <span><i aria-hidden="true">✓</i> 자동으로 저장돼요</span>
            </div>

            <div className="diary-actions">
              <button
                className={`diary-complete-button${entry.completed ? " completed" : ""}`}
                type="button"
                aria-pressed={Boolean(entry.completed)}
                disabled={!entry.mood && !entry.text.trim()}
                onClick={completeEntry}
              >
                <span aria-hidden="true">✓</span> {entry.completed ? "완료했어요" : "완료"}
              </button>
              <button
                className="diary-history-toggle"
                type="button"
                aria-expanded={diaryHistoryOpen}
                onClick={() => setDiaryHistoryOpen((open) => !open)}
              >
                {diaryHistoryOpen ? "기록 닫기" : `기록 보기${diaryEntries.length ? ` (${diaryEntries.length})` : ""}`}
              </button>
            </div>
            {entry.completed && (
              <p className="diary-complete-status" role="status">이날의 감정 기록을 완료했어요. 내용을 수정하면 다시 완료를 눌러 마무리할 수 있어요.</p>
            )}
            {diaryHistoryOpen && (
              <section className="diary-history" aria-label="저장된 감정 기록">
                <h3>내 감정 기록</h3>
                {diaryEntries.length ? (
                  <ul>
                    {diaryEntries.map(([date, savedEntry]) => {
                      const savedMood = moods.find((mood) => mood.id === savedEntry.mood);
                      const savedDate = new Intl.DateTimeFormat("ko-KR", {
                        month: "long",
                        day: "numeric",
                        weekday: "short",
                      }).format(fromDateKey(date));
                      return (
                        <li className="diary-history-item" key={date}>
                          <button
                            className="diary-history-open"
                            type="button"
                            aria-label={`${savedDate} 기록 보기 및 수정`}
                            onClick={() => openDiaryRecord(date)}
                          >
                            <span className="diary-history-date">{savedDate}</span>
                            <span className="diary-history-mood">
                              {savedMood && <MoodFace mood={savedMood} className="diary-history-face" />}
                              {savedMood?.label ?? "기분 미선택"}
                            </span>
                            <span className="diary-history-text">{savedEntry.text || "한 줄 기록 없음"}</span>
                            <span className="diary-history-edit">수정 →</span>
                          </button>
                          <button
                            className="diary-history-delete"
                            type="button"
                            aria-label={`${savedDate} 기록 삭제`}
                            onClick={() => removeDiaryRecord(date)}
                          >
                            삭제
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : <p>아직 작성된 감정 기록이 없어요.</p>}
              </section>
            )}

            <div className="gentle-reminder">
              <span className="reminder-icon" aria-hidden="true"><CloverIcon detailColor="#d6eaff" /></span>
              <p>하루를 돌아보는 것만으로도<br /><strong>오늘은 충분히 잘 보냈어요.</strong></p>
            </div>
          </article>
        </section>
      </main>

      <footer className="page-footer">
        <span className="footer-mark" aria-hidden="true"><CloverIcon detailColor="#f7f7f2" /></span>
        <p>계획하는 일주일, 기록하는 하루.</p>
        <button className="backup-button" type="button" onClick={downloadBackup}>
          <span aria-hidden="true">↓</span> 기록 백업
        </button>
        <span className="visually-hidden" role="status" aria-live="polite">{backupStatus}</span>
        <span>작은 일상을 차곡차곡, weeky</span>
      </footer>

      <nav className="bottom-nav" aria-label="Weeky 주요 메뉴">
        {bottomTabs.map((tab) => (
          <button
            className={`bottom-nav-tab${bottomView === tab.id ? " active" : ""}`}
            type="button"
            key={tab.id}
            aria-label={tab.ariaLabel}
            aria-pressed={bottomView === tab.id}
            onClick={() => selectBottomView(tab.id)}
          >
            <span className="bottom-nav-icon" aria-hidden="true">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {movingTask && (
        <div className="task-move-overlay" onClick={(event) => {
          if (event.target === event.currentTarget) setMovingTaskId(null);
        }}>
          <section className="task-move-dialog" role="dialog" aria-modal="true" aria-labelledby="task-move-title">
            <button
              className="task-move-close"
              type="button"
              aria-label="날짜 선택 닫기"
              onClick={() => setMovingTaskId(null)}
            >×</button>
            <p className="eyebrow">MOVE YOUR PLAN</p>
            <h2 id="task-move-title">다음 주 어느 날로 옮길까요?</h2>
            <p className="task-move-name">{movingTask.title}</p>
            <form className="task-move-form" onSubmit={moveTaskToSelectedDate}>
              <label htmlFor="task-move-date">옮길 날짜</label>
              <input
                autoFocus
                id="task-move-date"
                type="date"
                value={taskMoveDate}
                min={taskMoveWeekStart}
                max={taskMoveWeekEnd}
                onChange={(event) => setTaskMoveDate(event.target.value)}
                required
              />
              <p>
                다음 주 기간: {new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric" }).format(fromDateKey(taskMoveWeekStart))}
                {" — "}
                {new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric" }).format(fromDateKey(taskMoveWeekEnd))}
              </p>
              <div className="task-move-actions">
                <button type="button" onClick={() => setMovingTaskId(null)}>취소</button>
                <button
                  className="task-move-submit"
                  type="submit"
                  disabled={!taskMoveDate || taskMoveDate < taskMoveWeekStart || taskMoveDate > taskMoveWeekEnd}
                >이 날짜로 옮기기</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {calendarOpen && (
        <div className="calendar-overlay" onClick={(event) => {
          if (event.target === event.currentTarget) setCalendarOpen(false);
        }}>
          <section className="calendar-dialog" role="dialog" aria-modal="true" aria-labelledby="calendar-title">
            <button
              className="calendar-close"
              type="button"
              aria-label="달력 닫기"
              autoFocus
              onClick={() => setCalendarOpen(false)}
            >×</button>
            <p className="eyebrow">MY LITTLE CALENDAR</p>
            <div className="calendar-month-heading">
              <button type="button" aria-label="이전 달" onClick={() => setCalendarMonth((month) => shiftMonth(month, -1))}>‹</button>
              <h2 id="calendar-title">{calendarMonthLabel}</h2>
              <button type="button" aria-label="다음 달" onClick={() => setCalendarMonth((month) => shiftMonth(month, 1))}>›</button>
            </div>
            <div className="calendar-weekdays" aria-hidden="true">
              {weekdays.map((day) => <span key={day}>{day}</span>)}
            </div>
            <div className="calendar-grid">
              {monthDates.map((date) => {
                const hasCompletedPlan = data.tasks.some((task) => task.date === date && task.done);
                const hasActivity = hasCompletedPlan
                  || data.expenses.some((expense) => expense.date === date)
                  || Boolean(data.entries[date]?.mood || data.entries[date]?.text.trim());
                const dateLabel = new Intl.DateTimeFormat("ko-KR", { dateStyle: "full" })
                  .format(fromDateKey(date));
                return (
                  <button
                    className={`calendar-day${date.slice(0, 7) === calendarMonth.slice(0, 7) ? "" : " outside-month"}${date === selectedDate ? " selected" : ""}${date === today ? " is-today" : ""}`}
                    key={date}
                    type="button"
                    aria-label={`${dateLabel}${hasCompletedPlan ? ", 완료한 계획 있음" : hasActivity ? ", 기록 있음" : ""}`}
                    aria-pressed={date === selectedDate}
                    aria-current={date === today ? "date" : undefined}
                    onClick={() => {
                      setSelectedDate(date);
                      setCalendarOpen(false);
                    }}
                  >
                    <span>{fromDateKey(date).getDate()}</span>
                    <i className={`${hasActivity ? "has-activity" : ""}${hasCompletedPlan ? " has-completed-plan" : ""}`} aria-hidden="true">
                      {hasCompletedPlan ? "✓" : ""}
                    </i>
                  </button>
                );
              })}
            </div>
            <div className="calendar-legend">
              <span className="calendar-completed-mark" aria-hidden="true">✓</span> 완료한 계획
              <i aria-hidden="true" /> 그 외 기록
            </div>
            <button
              className="calendar-today-button"
              type="button"
              onClick={() => {
                setSelectedDate(today);
                setCalendarMonth(startOfMonth(today));
                setCalendarOpen(false);
              }}
            >오늘로 이동</button>
          </section>
        </div>
      )}

      {recapOpen && (
        <div className="recap-overlay" onClick={(event) => {
          if (event.target === event.currentTarget) setRecapOpen(false);
        }}>
          <section className="recap-dialog" role="dialog" aria-modal="true" aria-labelledby="recap-title">
            <button
              className="recap-close"
              type="button"
              aria-label="주간 돌아보기 닫기"
              autoFocus
              onClick={() => setRecapOpen(false)}
            >×</button>
            <div className="recap-heading">
              <p className="eyebrow">A WEEK, LITTLE BY LITTLE</p>
              <h2 id="recap-title">이번 주 돌아보기</h2>
              <span>{weekLabel}</span>
            </div>
            <div className="recap-stats">
              <div><span>할 일 완료</span><strong>{completedTasks}<small> / {weekTasks.length}</small></strong></div>
              <div><span>기록한 날</span><strong>{recordedDays}<small> / 7일</small></strong></div>
              <div><span>사용 금액</span><strong>{weeklyExpenseTotal.toLocaleString("ko-KR")}<small>원</small></strong></div>
            </div>
            <p className="recap-list-title">하루씩 모아보기</p>
            <ul className="recap-days">
              {weekDayDetails.map((day) => {
                const mood = moods.find((item) => item.id === day.entry.mood);
                return (
                  <li className="recap-day" key={day.date}>
                    <div className="recap-day-date">
                      <span>{day.day}</span>
                      <strong>{fromDateKey(day.date).getDate()}</strong>
                    </div>
                    <div className="recap-day-detail">
                      {mood ? (
                        <span className="recap-mood">
                          <MoodFace mood={mood} className="recap-mood-face" />
                          {mood.label}
                        </span>
                      ) : <span>기분 기록 없음</span>}
                      <small>{day.tasks ? `할 일 ${day.completed}/${day.tasks}` : "계획 없음"}</small>
                    </div>
                    <span className="recap-day-expense">
                      {day.expenses ? `${day.expenses.toLocaleString("ko-KR")}원` : "—"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="recap-footer">완벽하지 않아도, 이렇게 돌아본 한 주면 충분해요.</p>
          </section>
        </div>
      )}

      {receiptOpen && (
        <div className="receipt-overlay" onClick={(event) => {
          if (event.target === event.currentTarget) setReceiptOpen(false);
        }}>
          <section
            className="receipt-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-title"
          >
            <button
              className="receipt-close"
              type="button"
              aria-label="영수증 닫기"
              autoFocus
              onClick={() => setReceiptOpen(false)}
            >×</button>
            <div className="receipt-heading">
              <span className="receipt-clover" aria-hidden="true">
                <CloverIcon detailColor="#fffefa" />
              </span>
              <p className="eyebrow">WEEKY · DAILY RECEIPT</p>
              <h2 id="receipt-title">{selectedDate === today ? "오늘의 사용 내역" : `${dateHeading} 사용 내역`}</h2>
              <p>{dateHeading}</p>
            </div>

            {dateExpenses.length > 0 ? (
              <ul className="receipt-list">
                {dateExpenses.map((expense) => (
                  <li className="receipt-item" key={expense.id}>
                    <span>{expense.title}</span>
                    <span className="receipt-item-total">
                      {expense.amount.toLocaleString("ko-KR")}원
                      <button
                        type="button"
                        aria-label={`${expense.title} 삭제`}
                        onClick={() => removeExpense(expense.id)}
                      >×</button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="receipt-empty">
                <p>아직 기록한 사용 내역이 없어요.</p>
                <span>오늘 쓴 것을 가볍게 적어두세요.</span>
              </div>
            )}

            <form className="expense-form" onSubmit={addExpense}>
                <div className="expense-quick">
                  <div className="expense-quick-heading">
                    <span>빠른 항목</span>
                    <button
                      className="quick-add-toggle"
                      type="button"
                      onClick={() => {
                        setQuickItemFormOpen((open) => !open);
                        setQuickItemError("");
                      }}
                    >{quickItemFormOpen ? "취소" : "+ 카테고리 추가"}</button>
                  </div>
                  {data.quickItems.length > 0 ? (
                    <div className="quick-chips">
                      {data.quickItems.map((title) => (
                        <span className={`quick-chip${expenseTitle === title ? " selected" : ""}`} key={title}>
                          <button
                            className="quick-select"
                            type="button"
                            onClick={() => selectQuickExpense(title)}
                          >{title}</button>
                          <button
                            className="quick-remove"
                            type="button"
                            aria-label={`${title} 빠른 항목 삭제`}
                            onClick={() => removeQuickItem(title)}
                          >×</button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="quick-empty">등록된 항목이 없어요. 새 항목을 추가해 보세요.</p>
                  )}
                  {quickItemFormOpen && (
                    <div className="quick-category-form">
                      <input
                        aria-label="새 지출 카테고리"
                        value={quickItemTitle}
                        onChange={(event) => {
                          setQuickItemTitle(event.target.value);
                          setQuickItemError("");
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            addQuickItem();
                          }
                        }}
                        placeholder="예: 병원, 운동"
                        maxLength={20}
                      />
                      <button type="button" disabled={!quickItemTitle.trim()} onClick={addQuickItem}>추가</button>
                      {quickItemError && <span className="quick-error" role="alert">{quickItemError}</span>}
                    </div>
                  )}
                </div>
                <label>
                  사용한 항목
                  <input
                    value={expenseTitle}
                    onChange={(event) => setExpenseTitle(event.target.value)}
                    placeholder="예: 점심, 교통비"
                    maxLength={40}
                    required
                  />
                </label>
                <label>
                  금액
                  <span className="amount-input">
                    <input
                      ref={expenseAmountInput}
                      type="number"
                      inputMode="numeric"
                      min="1"
                      step="1"
                      value={expenseAmount}
                      onChange={(event) => setExpenseAmount(event.target.value)}
                      placeholder="0"
                      required
                    />
                    <span>원</span>
                  </span>
                </label>
                <button className="expense-add" type="submit">내역 추가 <span aria-hidden="true">+</span></button>
            </form>

            <div className="receipt-total">
              <span>총 사용 금액</span>
              <strong>{totalExpenses.toLocaleString("ko-KR")}원</strong>
            </div>
            <button
              className="receipt-history-toggle"
              type="button"
              onClick={() => {
                setExpandedHistoryDate(null);
                setReceiptOpen(false);
                setHistoryOpen(true);
              }}
            >
              전체 지출 내역 따로 보기
              <span aria-hidden="true">→</span>
            </button>
            <p className="receipt-footnote">기록은 이 기기에 자동 저장돼요.</p>
          </section>
        </div>
      )}

      {historyOpen && (
        <div className="history-overlay" onClick={(event) => {
          if (event.target === event.currentTarget) setHistoryOpen(false);
        }}>
          <section className="history-dialog" role="dialog" aria-modal="true" aria-labelledby="history-title">
            <button
              className="history-close"
              type="button"
              aria-label="전체 지출 내역 닫기"
              autoFocus
              onClick={() => setHistoryOpen(false)}
            >×</button>
            <div className="receipt-heading">
              <span className="receipt-clover" aria-hidden="true">
                <CloverIcon detailColor="#fffefa" />
              </span>
              <p className="eyebrow">WEEKY · ALL RECEIPTS</p>
              <h2 id="history-title">전체 지출 내역</h2>
              <p>{allExpenseGroups.length}일 · {data.expenses.length}건</p>
            </div>

            <div className="history-total">
              <span>전체 사용 금액</span>
              <strong>{allExpensesTotal.toLocaleString("ko-KR")}원</strong>
            </div>

            {allExpenseGroups.length > 0 ? (
              <div className="history-day-list">
                {allExpenseGroups.map((group) => {
                  const isExpanded = expandedHistoryDate === group.date;
                  const detailsId = `history-details-${group.date}`;
                  const dateLabel = new Intl.DateTimeFormat("ko-KR", { dateStyle: "full" })
                    .format(fromDateKey(group.date));
                  return (
                    <section className={`history-day${isExpanded ? " expanded" : ""}`} key={group.date}>
                      <button
                        className="history-day-toggle"
                        type="button"
                        aria-label={`${dateLabel} ${isExpanded ? "접기" : "펼치기"}`}
                        aria-expanded={isExpanded}
                        aria-controls={isExpanded ? detailsId : undefined}
                        onClick={() => setExpandedHistoryDate(isExpanded ? null : group.date)}
                      >
                        <span className="history-day-main">
                          <strong>{dateLabel}</strong>
                          <small>{group.expenses.length}건</small>
                        </span>
                        <span className="history-day-total">{group.total.toLocaleString("ko-KR")}원</span>
                        <span className="history-day-chevron" aria-hidden="true">{isExpanded ? "−" : "+"}</span>
                      </button>
                      {isExpanded && (
                        <div className="history-day-details" id={detailsId}>
                          <ul className="receipt-list">
                            {group.expenses.map((expense) => (
                              <li className="receipt-item" key={expense.id}>
                                <span>{expense.title}</span>
                                <span className="receipt-item-total">
                                  {expense.amount.toLocaleString("ko-KR")}원
                                  <button
                                    type="button"
                                    aria-label={`${group.date} ${expense.title} 삭제`}
                                    onClick={() => removeExpense(expense.id)}
                                  >×</button>
                                </span>
                              </li>
                            ))}
                          </ul>
                          <div className="all-receipt-subtotal">
                            <span>이 날짜 합계</span>
                            <strong>{group.total.toLocaleString("ko-KR")}원</strong>
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="receipt-empty">
                <p>아직 기록한 지출 내역이 없어요.</p>
                <span>하루 영수증에서 지출을 기록하면 여기에 모여요.</span>
              </div>
            )}

            <button
              className="history-return"
              type="button"
              onClick={() => {
                setHistoryOpen(false);
                setReceiptOpen(true);
              }}
            >선택한 날짜 영수증으로 돌아가기 <span aria-hidden="true">←</span></button>
            <p className="receipt-footnote">날짜를 눌러 하루씩 확인할 수 있어요.</p>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
