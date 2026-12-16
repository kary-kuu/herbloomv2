
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

// ==========================================
// DATE HELPERS
// ==========================================

const todayString = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const emptyTask = () => ({
  title: '',
  description: '',
  priority: 'Medium',
  status: 'To do',
  dueDate: todayString(),
  reminderAt: '',
  recurrence: 'None',
  category: 'General',
});

const formatDate = (value) => {
  if (!value) return 'ရက်သတ်မှတ်ထားခြင်းမရှိ';

  const date = new Date(`${value}T12:00:00`);

  return date.toLocaleDateString('my-MM', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatReminder = (value) => {
  if (!value) return 'Reminder မရှိပါ';

  const date = new Date(value);

  return date.toLocaleString('my-MM', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const getNextDueDate = (dateString, recurrence) => {
  if (!dateString || recurrence === 'None') return null;

  const date = new Date(`${dateString}T12:00:00`);

  if (recurrence === 'Daily') {
    date.setDate(date.getDate() + 1);
  }

  if (recurrence === 'Weekly') {
    date.setDate(date.getDate() + 7);
  }

  if (recurrence === 'Monthly') {
    const originalDay = date.getDate();

    date.setDate(1);
    date.setMonth(date.getMonth() + 1);

    const lastDay = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0
    ).getDate();

    date.setDate(Math.min(originalDay, lastDay));
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const priorityClass = {
  High: 'high',
  Medium: 'medium',
  Low: 'low',
};

// ==========================================
// DEMO DATA
// ==========================================

const createDemoTasks = () => [
  {
    id: 'demo-1',
    title: 'ကုန်ပစ္စည်းဓာတ်ပုံအသစ်များ ပြင်ဆင်ရန်',
    description:
      'Handbag collection အသစ်အတွက် Facebook နဲ့ TikTok မှာ တင်ဖို့ ပုံလှလှလေးတွေ ရိုက်ကူးပြီး ပြင်ဆင်ရန်။',
    priority: 'High',
    status: 'In progress',
    dueDate: todayString(),
    reminderAt: '',
    recurrence: 'None',
    category: 'Marketing',
  },
  {
    id: 'demo-2',
    title: 'Pending Customer Orders များ အတည်ပြုရန်',
    description:
      'Order တင်ထားပြီး ငွေပေးချေမှုနဲ့ ပစ္စည်းပို့ဆောင်မှု မအတည်ပြုရသေးတဲ့ Customer များကို ဆက်သွယ်ရန်။',
    priority: 'High',
    status: 'To do',
    dueDate: todayString(),
    reminderAt: '',
    recurrence: 'None',
    category: 'Orders',
  },
  {
    id: 'demo-3',
    title: 'Supplier ထံ ကုန်ပစ္စည်းဈေးနှုန်း မေးမြန်းရန်',
    description:
      'Cotton fabric နဲ့ packaging materials တွေရဲ့ လက်ရှိဈေးနှုန်း၊ Stock ရှိမရှိ စုံစမ်းရန်။',
    priority: 'Medium',
    status: 'To do',
    dueDate: todayString(),
    reminderAt: '',
    recurrence: 'Weekly',
    category: 'Suppliers',
  },
  {
    id: 'demo-4',
    title: 'Facebook Weekly Promotion Post တင်ရန်',
    description:
      'ဒီအပတ်အတွက် Product promotion content၊ ဈေးနှုန်းနဲ့ ပစ္စည်းဓာတ်ပုံတွေ ပြင်ဆင်ပြီး Page မှာ တင်ရန်။',
    priority: 'Medium',
    status: 'In progress',
    dueDate: addDays(2),
    reminderAt: `${addDays(2)}T09:00`,
    recurrence: 'Weekly',
    category: 'Marketing',
  },
  {
    id: 'demo-5',
    title: 'လစဉ်အသုံးစရိတ် စစ်ဆေးရန်',
    description:
      'Delivery fee၊ Packaging cost နဲ့ အခြားလုပ်ငန်းအသုံးစရိတ်တွေကို စာရင်းစစ်ရန်။',
    priority: 'Low',
    status: 'To do',
    dueDate: addDays(4),
    reminderAt: `${addDays(4)}T10:00`,
    recurrence: 'Monthly',
    category: 'Finance',
  },
  {
    id: 'demo-6',
    title: 'Product Stock စာရင်း ပြင်ဆင်ရန်',
    description:
      'Wallets၊ Bags နဲ့ Gift boxes တွေရဲ့ လက်ကျန်ပစ္စည်းအရေအတွက်ကို စစ်ဆေးပြီး စာရင်းသွင်းရန်။',
    priority: 'High',
    status: 'Completed',
    dueDate: addDays(-2),
    reminderAt: '',
    recurrence: 'None',
    category: 'Products',
    completedAt: new Date().toISOString(),
  },
  {
    id: 'demo-7',
    title: 'Customer Messages များ ပြန်လည်ဖြေကြားရန်',
    description:
      'Product information၊ Delivery charges နဲ့ Order inquiries များကို အချိန်မီ ပြန်ဖြေကြားရန်။',
    priority: 'Medium',
    status: 'To do',
    dueDate: addDays(-1),
    reminderAt: `${addDays(-1)}T15:00`,
    recurrence: 'Daily',
    category: 'Customers',
  },
  {
    id: 'demo-8',
    title: 'Packaging Materials ပြင်ဆင်ရန်',
    description:
      'Delivery bags၊ Thank-you cards၊ Ribbons နဲ့ Boxes များ လုံလောက်မှုရှိမရှိ စစ်ဆေးရန်။',
    priority: 'Low',
    status: 'Completed',
    dueDate: addDays(-3),
    reminderAt: '',
    recurrence: 'None',
    category: 'General',
    completedAt: new Date().toISOString(),
  },
];

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function Tasks() {
  const { data, addRecord, updateRecord, deleteRecord } = useApp();

  // Demo Mode
  const [demoMode, setDemoMode] = useState(true);
  const [demoRecords, setDemoRecords] = useState(createDemoTasks);

  // Real and demo data separation
  const realTasks = data?.tasks ?? [];
  const tasks = demoMode ? demoRecords : realTasks;

  // UI states
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTask());

  const today = todayString();

  const filters = [
    { value: 'All', label: 'အားလုံး' },
    { value: 'Today', label: 'ယနေ့' },
    { value: 'Upcoming', label: 'လာမည့်ရက်များ' },
    { value: 'Overdue', label: 'ရက်ကျော်နေသော' },
    { value: 'Completed', label: 'ပြီးစီးပြီး' },
  ];

  // ==========================================
  // FILTER & SORT
  // ==========================================

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.status === 'Completed' && b.status !== 'Completed') return 1;
      if (a.status !== 'Completed' && b.status === 'Completed') return -1;

      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return sortedTasks.filter((task) => {
      const title = String(task.title ?? '').toLowerCase();
      const description = String(task.description ?? '').toLowerCase();
      const query = search.toLowerCase();

      const matchesSearch =
        title.includes(query) || description.includes(query);

      if (!matchesSearch) return false;

      if (activeFilter === 'Today') {
        return task.dueDate === today && task.status !== 'Completed';
      }

      if (activeFilter === 'Upcoming') {
        return task.dueDate > today && task.status !== 'Completed';
      }

      if (activeFilter === 'Overdue') {
        return task.dueDate < today && task.status !== 'Completed';
      }

      if (activeFilter === 'Completed') {
        return task.status === 'Completed';
      }

      return true;
    });
  }, [sortedTasks, activeFilter, search, today]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const activeTasks = tasks.filter(
    (task) => task.status !== 'Completed'
  );

  const todayTasks = activeTasks.filter(
    (task) => task.dueDate === today
  );

  const overdueTasks = activeTasks.filter(
    (task) => task.dueDate && task.dueDate < today
  );

  const completedTasks = tasks.filter(
    (task) => task.status === 'Completed'
  );

  const reminders = activeTasks
    .filter((task) => task.reminderAt)
    .sort((a, b) => a.reminderAt.localeCompare(b.reminderAt));

  const upcomingReminders = reminders.filter(
    (task) => new Date(task.reminderAt) >= new Date()
  );

  const dueReminders = reminders.filter(
    (task) => new Date(task.reminderAt) < new Date()
  );

  // ==========================================
  // CRUD FUNCTIONS
  // ==========================================

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyTask());
    setShowForm(true);
  };

  const openEditForm = (task) => {
    setEditingId(task.id);

    setForm({
      title: task.title ?? '',
      description: task.description ?? '',
      priority: task.priority ?? 'Medium',
      status: task.status ?? 'To do',
      dueDate: task.dueDate ?? '',
      reminderAt: task.reminderAt ?? '',
      recurrence: task.recurrence ?? 'None',
      category: task.category ?? 'General',
    });

    setShowForm(true);
  };

  const saveTask = (record) => {
    if (demoMode) {
      if (editingId) {
        setDemoRecords((previous) =>
          previous.map((task) =>
            task.id === editingId ? { ...task, ...record } : task
          )
        );
      } else {
        setDemoRecords((previous) => [
          {
            ...record,
            id: `demo-${Date.now()}`,
            completedAt: null,
          },
          ...previous,
        ]);
      }

      return;
    }

    if (editingId) {
      updateRecord('tasks', editingId, record);
    } else {
      addRecord('tasks', {
        ...record,
        completedAt: null,
      });
    }
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.title.trim()) return;

    saveTask({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      updatedAt: new Date().toISOString(),
    });

    setShowForm(false);
    setEditingId(null);
    setForm(emptyTask());
  };

  const updateTask = (taskId, updates) => {
    if (demoMode) {
      setDemoRecords((previous) =>
        previous.map((task) =>
          task.id === taskId ? { ...task, ...updates } : task
        )
      );
    } else {
      updateRecord('tasks', taskId, updates);
    }
  };

  const handleStatusChange = (task, newStatus) => {
    if (newStatus === 'Completed' && task.status !== 'Completed') {
      updateTask(task.id, {
        status: 'Completed',
        completedAt: new Date().toISOString(),
      });

      if (task.recurrence && task.recurrence !== 'None') {
        const nextDate = getNextDueDate(
          task.dueDate,
          task.recurrence
        );

        if (nextDate) {
          const nextTask = {
            title: task.title,
            description: task.description ?? '',
            priority: task.priority ?? 'Medium',
            status: 'To do',
            dueDate: nextDate,
            reminderAt: '',
            recurrence: task.recurrence,
            category: task.category ?? 'General',
            completedAt: null,
          };

          if (demoMode) {
            setDemoRecords((previous) => [
              {
                ...nextTask,
                id: `demo-${Date.now()}`,
              },
              ...previous,
            ]);
          } else {
            addRecord('tasks', nextTask);
          }
        }
      }

      return;
    }

    updateTask(task.id, {
      status: newStatus,
      completedAt: null,
    });
  };

  const handleDelete = (task) => {
    const confirmed = window.confirm(
      `"${task.title}" ကို ဖျက်မှာ သေချာပါသလား။`
    );

    if (!confirmed) return;

    if (demoMode) {
      setDemoRecords((previous) =>
        previous.filter((item) => item.id !== task.id)
      );
    } else {
      deleteRecord('tasks', task.id);
    }
  };

  const setField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ==========================================
  // DISPLAY HELPERS
  // ==========================================

  const getTaskLabel = (task) => {
    if (task.status === 'Completed') return 'ပြီးစီးပြီး';
    if (task.dueDate && task.dueDate < today) return 'ရက်ကျော်နေပြီ';
    if (task.dueDate === today) return 'ယနေ့လုပ်ရန်';
    if (task.dueDate && task.dueDate > today) return 'လာမည့်ရက်';
    return 'ရက်မသတ်မှတ်ရသေး';
  };

  const getReminderLabel = (task) => {
    if (!task.reminderAt) return null;

    const reminderTime = new Date(task.reminderAt);

    if (reminderTime < new Date()) return 'သတ်မှတ်ချိန်ကျော်သွားပြီ';

    return formatReminder(task.reminderAt);
  };

  const statusCounts = {
    todo: tasks.filter((task) => task.status === 'To do').length,
    progress: tasks.filter((task) => task.status === 'In progress').length,
    completed: completedTasks.length,
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="tasks-page">
      <style>{`
        .tasks-page {
          padding: 28px 30px 50px;
          color: #29253a;
          min-height: 100vh;
          background: #faf9fd;
        }

        .tasks-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 26px;
        }

        .tasks-eyebrow {
          color: #8875b5;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
          margin-bottom: 7px;
        }

        .tasks-header h1 {
          font-size: 29px;
          font-weight: 800;
          margin: 0;
          letter-spacing: -0.8px;
        }

        .tasks-header p {
          color: #898597;
          margin: 8px 0 0;
          font-size: 14px;
        }

        .tasks-primary-btn {
          border: none;
          background: #8068ae;
          color: white;
          padding: 12px 18px;
          border-radius: 11px;
          font-weight: 700;
          font-size: 13px;
          white-space: nowrap;
          transition: .2s;
        }

        .tasks-primary-btn:hover {
          background: #6d5799;
          transform: translateY(-1px);
        }

        .tasks-demo-btn {
          border: 1px solid #e8e1f1;
          background: white;
          color: #725b9d;
          padding: 11px 14px;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 750;
          white-space: nowrap;
        }

        .tasks-demo-btn.active {
          background: #f0ebf8;
          border-color: #e1d7f0;
        }

        .tasks-demo-notice {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #f3effa;
          border: 1px solid #e8e0f3;
          padding: 13px 15px;
          border-radius: 11px;
          margin-bottom: 18px;
          color: #725b9d;
          font-size: 12px;
          line-height: 1.6;
        }

        .tasks-demo-notice i {
          font-size: 17px;
          flex-shrink: 0;
        }

        .tasks-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 24px;
        }

        .tasks-stat {
          background: white;
          border: 1px solid #efedf4;
          border-radius: 15px;
          padding: 18px 19px;
        }

        .tasks-stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
        }

        .tasks-stat-label {
          font-size: 12px;
          color: #858092;
          font-weight: 600;
        }

        .tasks-stat-icon {
          width: 33px;
          height: 33px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          background: #f2eef9;
          color: #8068ae;
          font-size: 15px;
        }

        .tasks-stat-number {
          font-size: 27px;
          font-weight: 800;
          line-height: 1;
        }

        .tasks-stat-note {
          font-size: 11px;
          color: #a09baa;
          margin-top: 8px;
        }

        .tasks-workspace {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px;
          gap: 20px;
          align-items: start;
        }

        .tasks-main-card,
        .tasks-side-card {
          background: white;
          border: 1px solid #efedf4;
          border-radius: 16px;
          overflow: hidden;
        }

        .tasks-main-top {
          padding: 20px 21px 15px;
          border-bottom: 1px solid #f1eff5;
        }

        .tasks-main-title {
          font-size: 17px;
          font-weight: 800;
          margin: 0 0 5px;
        }

        .tasks-main-subtitle {
          color: #9691a1;
          font-size: 12px;
          margin: 0;
        }

        .tasks-toolbar {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: center;
          margin-top: 18px;
          flex-wrap: wrap;
        }

        .tasks-filters {
          display: flex;
          gap: 5px;
          flex-wrap: wrap;
        }

        .tasks-filter {
          border: none;
          background: transparent;
          padding: 8px 11px;
          border-radius: 8px;
          color: #898496;
          font-size: 12px;
          font-weight: 700;
        }

        .tasks-filter.active {
          background: #f0ebf8;
          color: #725b9d;
        }

        .tasks-search {
          width: 190px;
          max-width: 100%;
          border: 1px solid #ebe8f0;
          background: #fcfbfd;
          padding: 9px 12px;
          border-radius: 9px;
          outline: none;
          font-size: 12px;
          color: #373143;
        }

        .tasks-search:focus,
        .tasks-form-control:focus {
          border-color: #a895cc;
          box-shadow: 0 0 0 3px rgba(128, 104, 174, .09);
        }

        .tasks-list {
          padding: 4px 20px 12px;
        }

        .tasks-item {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          padding: 17px 2px;
          border-bottom: 1px solid #f2f0f5;
        }

        .tasks-item:last-child {
          border-bottom: none;
        }

        .tasks-check {
          width: 19px;
          height: 19px;
          accent-color: #8068ae;
          flex-shrink: 0;
          margin-top: 3px;
          cursor: pointer;
        }

        .tasks-item-content {
          flex: 1;
          min-width: 0;
        }

        .tasks-item-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .tasks-item-title {
          font-size: 14px;
          font-weight: 750;
          margin: 0;
          color: #393347;
          overflow-wrap: anywhere;
        }

        .tasks-item-title.done {
          color: #aaa5b2;
          text-decoration: line-through;
        }

        .tasks-item-description {
          font-size: 12px;
          color: #918c9c;
          margin: 6px 0 9px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .tasks-meta {
          display: flex;
          gap: 13px;
          flex-wrap: wrap;
          align-items: center;
          color: #9994a2;
          font-size: 11px;
        }

        .tasks-meta span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .tasks-priority,
        .tasks-status-badge {
          display: inline-flex;
          align-items: center;
          border-radius: 20px;
          padding: 4px 8px;
          font-size: 10px;
          font-weight: 800;
        }

        .tasks-priority.high {
          color: #c15e65;
          background: #fff0f0;
        }

        .tasks-priority.medium {
          color: #a17b36;
          background: #fff8e9;
        }

        .tasks-priority.low {
          color: #568b77;
          background: #edf8f2;
        }

        .tasks-status-badge {
          color: #78649e;
          background: #f2eef9;
        }

        .tasks-status-badge.overdue {
          color: #c15e65;
          background: #fff0f0;
        }

        .tasks-status-badge.completed {
          color: #568b77;
          background: #edf8f2;
        }

        .tasks-item-actions {
          display: flex;
          gap: 5px;
          flex-shrink: 0;
        }

        .tasks-icon-btn {
          border: none;
          background: transparent;
          color: #aaa4b3;
          width: 30px;
          height: 30px;
          border-radius: 8px;
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .tasks-icon-btn:hover {
          background: #f3f0f8;
          color: #725b9d;
        }

        .tasks-icon-btn.delete:hover {
          background: #fff0f0;
          color: #c15e65;
        }

        .tasks-empty {
          text-align: center;
          padding: 55px 20px;
          color: #9791a1;
        }

        .tasks-empty-icon {
          font-size: 30px;
          color: #b4a4d0;
          margin-bottom: 12px;
        }

        .tasks-empty h3 {
          color: #514a60;
          font-size: 15px;
          font-weight: 800;
          margin-bottom: 6px;
        }

        .tasks-empty p {
          font-size: 12px;
          margin: 0;
        }

        .tasks-side-card {
          padding: 19px;
          margin-bottom: 16px;
        }

        .tasks-side-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 15px;
        }

        .tasks-side-heading h3 {
          font-size: 14px;
          font-weight: 800;
          margin: 0;
        }

        .tasks-side-heading span {
          color: #a39daa;
          font-size: 11px;
        }

        .tasks-reminder {
          padding: 12px 0;
          border-bottom: 1px solid #f1eff5;
        }

        .tasks-reminder:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .tasks-reminder-title {
          font-size: 12px;
          font-weight: 750;
          color: #514a60;
          margin-bottom: 5px;
          overflow-wrap: anywhere;
        }

        .tasks-reminder-time {
          font-size: 11px;
          color: #938d9e;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .tasks-reminder-time.passed {
          color: #c15e65;
        }

        .tasks-side-empty {
          color: #a19baa;
          font-size: 12px;
          line-height: 1.7;
        }

        .tasks-reminder-note {
          background: #f7f4fb;
          border-radius: 11px;
          padding: 12px;
          color: #786b91;
          font-size: 11px;
          line-height: 1.7;
          margin-top: 12px;
        }

        .tasks-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1050;
          background: rgba(35, 29, 48, .42);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }

        .tasks-modal {
          background: white;
          width: 100%;
          max-width: 570px;
          max-height: 92vh;
          overflow-y: auto;
          border-radius: 18px;
          box-shadow: 0 20px 70px rgba(30, 20, 50, .2);
        }

        .tasks-modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: 22px 24px 16px;
          border-bottom: 1px solid #f0edf4;
        }

        .tasks-modal-header h2 {
          font-size: 19px;
          font-weight: 800;
          margin: 0;
        }

        .tasks-modal-header p {
          color: #9690a0;
          font-size: 12px;
          margin: 5px 0 0;
        }

        .tasks-modal-close {
          border: none;
          background: #f5f2f8;
          width: 31px;
          height: 31px;
          border-radius: 9px;
          color: #766b88;
        }

        .tasks-form {
          padding: 20px 24px 24px;
        }

        .tasks-form-group {
          margin-bottom: 15px;
        }

        .tasks-form-group label {
          display: block;
          font-size: 12px;
          color: #625b70;
          font-weight: 750;
          margin-bottom: 7px;
        }

        .tasks-form-control {
          display: block;
          width: 100%;
          border: 1px solid #e9e5ef;
          border-radius: 9px;
          padding: 10px 11px;
          font-size: 13px;
          outline: none;
          color: #40394e;
          background: white;
        }

        .tasks-form-control::placeholder {
          color: #b2adba;
        }

        .tasks-form textarea {
          resize: vertical;
          min-height: 85px;
        }

        .tasks-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

        .tasks-form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 22px;
        }

        .tasks-cancel-btn,
        .tasks-save-btn {
          border-radius: 9px;
          padding: 10px 17px;
          font-size: 12px;
          font-weight: 750;
        }

        .tasks-cancel-btn {
          border: 1px solid #e9e5ef;
          color: #777182;
          background: white;
        }

        .tasks-save-btn {
          border: none;
          color: white;
          background: #8068ae;
        }

        .tasks-save-btn:hover {
          background: #6d5799;
        }

        @media (max-width: 1050px) {
          .tasks-workspace {
            grid-template-columns: 1fr;
          }

          .tasks-side-column {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
          }
        }

        @media (max-width: 700px) {
          .tasks-page {
            padding: 20px 14px 35px;
          }

          .tasks-header {
            flex-direction: column;
          }

          .tasks-header h1 {
            font-size: 25px;
          }

          .tasks-header-actions {
            width: 100%;
          }

          .tasks-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .tasks-stat {
            padding: 14px;
          }

          .tasks-stat-number {
            font-size: 23px;
          }

          .tasks-side-column {
            grid-template-columns: 1fr;
          }

          .tasks-main-top {
            padding: 17px 14px 13px;
          }

          .tasks-list {
            padding: 3px 13px 10px;
          }

          .tasks-search {
            width: 100%;
          }

          .tasks-toolbar {
            align-items: stretch;
          }

          .tasks-filters {
            width: 100%;
          }

          .tasks-filter {
            padding: 7px 9px;
            font-size: 11px;
          }

          .tasks-item {
            gap: 9px;
          }

          .tasks-item-actions {
            flex-direction: column;
          }

          .tasks-form-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .tasks-modal-header,
          .tasks-form {
            padding-left: 17px;
            padding-right: 17px;
          }
        }
      `}</style>

      {/* HEADER */}
      <div className="tasks-header">
        <div>
          <div className="tasks-eyebrow">Business Workspace</div>
          <h1>လုပ်ငန်းတာဝန်များ</h1>
          <p>
            နေ့စဉ်လုပ်ငန်းဆောင်တာများကို စနစ်တကျ စီမံပြီး
            အချိန်မီ ပြီးမြောက်အောင် လုပ်ဆောင်ပါ။
          </p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap tasks-header-actions">
          <button
            type="button"
            className={`tasks-demo-btn ${demoMode ? 'active' : ''}`}
            onClick={() => setDemoMode((previous) => !previous)}
          >
            <i className="bi bi-magic me-2"></i>
            {demoMode ? 'Demo Mode: ON' : 'Demo Mode: OFF'}
          </button>

          <button
            className="tasks-primary-btn"
            onClick={openCreateForm}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Task အသစ်ထည့်ရန်
          </button>
        </div>
      </div>

      {/* DEMO NOTICE */}
      {demoMode && (
        <div className="tasks-demo-notice">
          <i className="bi bi-info-circle"></i>
          <span>
            <strong>Demo Mode ဖွင့်ထားသည်။</strong>
            {' '}စမ်းသပ်ရန်အတွက် နမူနာလုပ်ငန်းတာဝန်များကို ပြသထားပါတယ်။
            ဒီနေရာမှာ ပြောင်းလဲမှုများလုပ်တာက သင့်ရဲ့ တကယ့်လုပ်ငန်းဒေတာကို
            သက်ရောက်မှုမရှိပါ။
          </span>
        </div>
      )}

      {/* STATISTICS */}
      <div className="tasks-stats">
        <div className="tasks-stat">
          <div className="tasks-stat-top">
            <span className="tasks-stat-label">လုပ်ဆောင်ရန်ကျန်</span>
            <span className="tasks-stat-icon">
              <i className="bi bi-list-check"></i>
            </span>
          </div>
          <div className="tasks-stat-number">{activeTasks.length}</div>
          <div className="tasks-stat-note">
            မပြီးစီးသေးသော Tasks
          </div>
        </div>

        <div className="tasks-stat">
          <div className="tasks-stat-top">
            <span className="tasks-stat-label">ယနေ့လုပ်ရန်</span>
            <span className="tasks-stat-icon">
              <i className="bi bi-calendar-day"></i>
            </span>
          </div>
          <div className="tasks-stat-number">{todayTasks.length}</div>
          <div className="tasks-stat-note">
            ယနေ့ သတ်မှတ်ထားသော Tasks
          </div>
        </div>

        <div className="tasks-stat">
          <div className="tasks-stat-top">
            <span className="tasks-stat-label">ရက်ကျော်နေသော</span>
            <span className="tasks-stat-icon">
              <i className="bi bi-exclamation-circle"></i>
            </span>
          </div>
          <div className="tasks-stat-number">{overdueTasks.length}</div>
          <div className="tasks-stat-note">
            သတ်မှတ်ရက်ကျော်လွန်နေသော Tasks
          </div>
        </div>

        <div className="tasks-stat">
          <div className="tasks-stat-top">
            <span className="tasks-stat-label">ပြီးစီးပြီး</span>
            <span className="tasks-stat-icon">
              <i className="bi bi-check2-circle"></i>
            </span>
          </div>
          <div className="tasks-stat-number">{completedTasks.length}</div>
          <div className="tasks-stat-note">
            ပြီးမြောက်အောင် လုပ်ဆောင်ထားသော Tasks
          </div>
        </div>
      </div>

      {/* MAIN WORKSPACE */}
      <div className="tasks-workspace">
        <section className="tasks-main-card">
          <div className="tasks-main-top">
            <h2 className="tasks-main-title">လုပ်ငန်းတာဝန်စာရင်း</h2>
            <p className="tasks-main-subtitle">
              လုပ်ငန်းဆောင်တာများကို ကြည့်ရှုပြီး စီမံခန့်ခွဲပါ။
            </p>

            <div className="tasks-toolbar">
              <div className="tasks-filters">
                {filters.map((filter) => (
                  <button
                    key={filter.value}
                    className={`tasks-filter ${
                      activeFilter === filter.value ? 'active' : ''
                    }`}
                    onClick={() => setActiveFilter(filter.value)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <input
                className="tasks-search"
                type="search"
                placeholder="Task ရှာရန်..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="tasks-list">
            {filteredTasks.length === 0 ? (
              <div className="tasks-empty">
                <div className="tasks-empty-icon">
                  <i className="bi bi-clipboard2-check"></i>
                </div>
                <h3>Task မတွေ့ရှိပါ</h3>
                <p>
                  {search
                    ? 'အခြားစာလုံးတစ်ခုနဲ့ ပြန်ရှာကြည့်ပါ။'
                    : 'လုပ်ငန်းတာဝန်အသစ်တစ်ခု စတင်ထည့်သွင်းနိုင်ပါတယ်။'}
                </p>
              </div>
            ) : (
              filteredTasks.map((task) => {
                const label = getTaskLabel(task);

                return (
                  <div className="tasks-item" key={task.id}>
                    <input
                      className="tasks-check"
                      type="checkbox"
                      checked={task.status === 'Completed'}
                      onChange={(event) =>
                        handleStatusChange(
                          task,
                          event.target.checked ? 'Completed' : 'To do'
                        )
                      }
                      aria-label={`${task.title} ပြီးစီးရန်`}
                    />

                    <div className="tasks-item-content">
                      <div className="tasks-item-title-row">
                        <h3
                          className={`tasks-item-title ${
                            task.status === 'Completed' ? 'done' : ''
                          }`}
                        >
                          {task.title}
                        </h3>

                        <span
                          className={`tasks-priority ${
                            priorityClass[task.priority] ?? 'medium'
                          }`}
                        >
                          {task.priority === 'High'
                            ? 'အရေးကြီး'
                            : task.priority === 'Medium'
                            ? 'ပုံမှန်'
                            : 'အရေးမကြီး'}
                        </span>

                        <span
                          className={`tasks-status-badge ${
                            task.status === 'Completed'
                              ? 'completed'
                              : label === 'ရက်ကျော်နေပြီ'
                              ? 'overdue'
                              : ''
                          }`}
                        >
                          {label}
                        </span>
                      </div>

                      {task.description && (
                        <p className="tasks-item-description">
                          {task.description}
                        </p>
                      )}

                      <div className="tasks-meta">
                        <span>
                          <i className="bi bi-calendar3"></i>
                          {formatDate(task.dueDate)}
                        </span>

                        <span>
                          <i className="bi bi-folder2"></i>
                          {task.category ?? 'General'}
                        </span>

                        {task.recurrence &&
                          task.recurrence !== 'None' && (
                            <span>
                              <i className="bi bi-arrow-repeat"></i>
                              {task.recurrence === 'Daily'
                                ? 'နေ့စဉ်'
                                : task.recurrence === 'Weekly'
                                ? 'အပတ်စဉ်'
                                : 'လစဉ်'}
                            </span>
                          )}

                        {task.reminderAt && (
                          <span>
                            <i className="bi bi-bell"></i>
                            Reminder သတ်မှတ်ထားသည်
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="tasks-item-actions">
                      <button
                        className="tasks-icon-btn"
                        title="ပြင်ဆင်ရန်"
                        onClick={() => openEditForm(task)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>

                      <button
                        className="tasks-icon-btn delete"
                        title="ဖျက်ရန်"
                        onClick={() => handleDelete(task)}
                      >
                        <i className="bi bi-trash3"></i>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* SIDE COLUMN */}
        <aside className="tasks-side-column">
          <section className="tasks-side-card">
            <div className="tasks-side-heading">
              <h3>
                <i
                  className="bi bi-bell me-2"
                  style={{ color: '#8068ae' }}
                ></i>
                Reminders
              </h3>
              <span>{reminders.length} ခု</span>
            </div>

            {upcomingReminders.length === 0 &&
            dueReminders.length === 0 ? (
              <p className="tasks-side-empty">
                Reminder များ မသတ်မှတ်ရသေးပါ။
                Task အသစ်ထည့်တဲ့အခါ Reminder အချိန်ကို
                သတ်မှတ်နိုင်ပါတယ်။
              </p>
            ) : (
              <>
                {dueReminders.map((task) => (
                  <div className="tasks-reminder" key={`past-${task.id}`}>
                    <div className="tasks-reminder-title">
                      {task.title}
                    </div>
                    <div className="tasks-reminder-time passed">
                      <i className="bi bi-clock-history"></i>
                      {getReminderLabel(task)}
                    </div>
                  </div>
                ))}

                {upcomingReminders.map((task) => (
                  <div
                    className="tasks-reminder"
                    key={`upcoming-${task.id}`}
                  >
                    <div className="tasks-reminder-title">
                      {task.title}
                    </div>
                    <div className="tasks-reminder-time">
                      <i className="bi bi-clock"></i>
                      {getReminderLabel(task)}
                    </div>
                  </div>
                ))}
              </>
            )}

            <div className="tasks-reminder-note">
              <i className="bi bi-info-circle me-1"></i>
              Reminder များကို HerBloom ထဲတွင် ပြသပေးခြင်းဖြစ်ပြီး
              Browser ပိတ်ထားချိန်တွင် Notification မပို့သေးပါ။
            </div>
          </section>

          <section className="tasks-side-card">
            <div className="tasks-side-heading">
              <h3>လုပ်ငန်းအခြေအနေ</h3>
            </div>

            <div className="tasks-reminder">
              <div className="d-flex justify-content-between align-items-center">
                <span style={{ fontSize: 12, color: '#827c8e' }}>
                  လုပ်ဆောင်ရန်
                </span>
                <strong style={{ fontSize: 13 }}>
                  {statusCounts.todo}
                </strong>
              </div>
            </div>

            <div className="tasks-reminder">
              <div className="d-flex justify-content-between align-items-center">
                <span style={{ fontSize: 12, color: '#827c8e' }}>
                  လုပ်ဆောင်နေဆဲ
                </span>
                <strong style={{ fontSize: 13 }}>
                  {statusCounts.progress}
                </strong>
              </div>
            </div>

            <div className="tasks-reminder">
              <div className="d-flex justify-content-between align-items-center">
                <span style={{ fontSize: 12, color: '#827c8e' }}>
                  ပြီးစီးပြီး
                </span>
                <strong style={{ fontSize: 13 }}>
                  {statusCounts.completed}
                </strong>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div
          className="tasks-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <div
            className="tasks-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tasks-modal-title"
          >
            <div className="tasks-modal-header">
              <div>
                <h2 id="tasks-modal-title">
                  {editingId
                    ? 'Task ပြင်ဆင်ရန်'
                    : 'လုပ်ငန်းတာဝန်အသစ် ထည့်ရန်'}
                </h2>
                <p>
                  လုပ်ငန်းတာဝန်အတွက် လိုအပ်တဲ့ အချက်အလက်များ ဖြည့်သွင်းပါ။
                </p>
              </div>

              <button
                className="tasks-modal-close"
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="ပိတ်ရန်"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form className="tasks-form" onSubmit={handleSave}>
              <div className="tasks-form-group">
                <label>Task အမည် *</label>
                <input
                  className="tasks-form-control"
                  type="text"
                  placeholder="ဥပမာ - Product ဓာတ်ပုံများ ပြင်ဆင်ရန်"
                  value={form.title}
                  onChange={(event) =>
                    setField('title', event.target.value)
                  }
                  required
                  autoFocus
                />
              </div>

              <div className="tasks-form-group">
                <label>အသေးစိတ်ဖော်ပြချက်</label>
                <textarea
                  className="tasks-form-control"
                  placeholder="ဒီလုပ်ငန်းတာဝန်အကြောင်း အသေးစိတ်ရေးပါ..."
                  value={form.description}
                  onChange={(event) =>
                    setField('description', event.target.value)
                  }
                />
              </div>

              <div className="tasks-form-grid">
                <div className="tasks-form-group">
                  <label>ဦးစားပေးအဆင့်</label>
                  <select
                    className="tasks-form-control"
                    value={form.priority}
                    onChange={(event) =>
                      setField('priority', event.target.value)
                    }
                  >
                    <option value="High">အရေးကြီး</option>
                    <option value="Medium">ပုံမှန်</option>
                    <option value="Low">အရေးမကြီး</option>
                  </select>
                </div>

                <div className="tasks-form-group">
                  <label>လုပ်ငန်းအခြေအနေ</label>
                  <select
                    className="tasks-form-control"
                    value={form.status}
                    onChange={(event) =>
                      setField('status', event.target.value)
                    }
                  >
                    <option value="To do">လုပ်ဆောင်ရန်</option>
                    <option value="In progress">လုပ်ဆောင်နေဆဲ</option>
                    <option value="Completed">ပြီးစီးပြီး</option>
                  </select>
                </div>
              </div>

              <div className="tasks-form-grid">
                <div className="tasks-form-group">
                  <label>ပြီးစီးရမည့်ရက်</label>
                  <input
                    className="tasks-form-control"
                    type="date"
                    value={form.dueDate}
                    onChange={(event) =>
                      setField('dueDate', event.target.value)
                    }
                  />
                </div>

                <div className="tasks-form-group">
                  <label>လုပ်ငန်းအမျိုးအစား</label>
                  <select
                    className="tasks-form-control"
                    value={form.category}
                    onChange={(event) =>
                      setField('category', event.target.value)
                    }
                  >
                    <option value="General">အထွေထွေ</option>
                    <option value="Orders">Orders</option>
                    <option value="Products">Products</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Finance">Finance</option>
                    <option value="Customers">Customers</option>
                    <option value="Suppliers">Suppliers</option>
                  </select>
                </div>
              </div>

              <div className="tasks-form-group">
                <label>Reminder ရက်စွဲနှင့် အချိန်</label>
                <input
                  className="tasks-form-control"
                  type="datetime-local"
                  value={form.reminderAt}
                  onChange={(event) =>
                    setField('reminderAt', event.target.value)
                  }
                />
              </div>

              <div className="tasks-form-group">
                <label>ထပ်ခါထပ်ခါ ပြုလုပ်ရန်</label>
                <select
                  className="tasks-form-control"
                  value={form.recurrence}
                  onChange={(event) =>
                    setField('recurrence', event.target.value)
                  }
                >
                  <option value="None">ထပ်မလုပ်ပါ</option>
                  <option value="Daily">နေ့စဉ်</option>
                  <option value="Weekly">အပတ်စဉ်</option>
                  <option value="Monthly">လစဉ်</option>
                </select>

                <small style={{ color: '#9993a2', fontSize: 11 }}>
                  Task ကို ပြီးစီးကြောင်း သတ်မှတ်လိုက်တဲ့အခါ
                  နောက်တစ်ကြိမ်လုပ်ရမည့် Task ကို အလိုအလျောက် ဖန်တီးပေးမည်။
                </small>
              </div>

              <div className="tasks-form-actions">
                <button
                  className="tasks-cancel-btn"
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  မလုပ်တော့ပါ
                </button>

                <button className="tasks-save-btn" type="submit">
                  {editingId ? 'ပြင်ဆင်မှု သိမ်းရန်' : 'Task သိမ်းရန်'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
