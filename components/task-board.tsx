"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  GripVertical,
  MoreHorizontal,
  Plus,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskImportance = "high" | "normal";

export type Task = {
  id: string;
  user_id: string;
  title: string;
  importance: TaskImportance;
  status: TaskStatus;
  created_at: string;
};

type TaskBoardProps = {
  email: string;
  initialTasks: Task[];
  initialError?: boolean;
};

const columns: { status: TaskStatus; title: string }[] = [
  { status: "todo", title: "시작 전" },
  { status: "in_progress", title: "진행 중" },
  { status: "done", title: "완료" },
];

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return "잠시 후 다시 시도해 주세요.";
}

export function TaskBoard({
  email,
  initialTasks,
  initialError = false,
}: TaskBoardProps) {
  const supabase = useMemo(() => createClient(), []);
  const [tasks, setTasks] = useState(initialTasks);
  const [error, setError] = useState(
    initialError ? "할 일을 불러오지 못했어요. 새로고침해 주세요." : "",
  );
  const [notice, setNotice] = useState("");
  const [activeDrop, setActiveDrop] = useState<TaskStatus | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [importance, setImportance] = useState<TaskImportance>("normal");
  const [formError, setFormError] = useState("");
  const titleInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!dialogOpen) return;
    titleInput.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        setDialogOpen(false);
        setEditingTask(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [dialogOpen, isSaving]);

  function openCreateDialog() {
    setEditingTask(null);
    setTitle("");
    setImportance("normal");
    setFormError("");
    setError("");
    setDialogOpen(true);
  }

  function openEditDialog(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setImportance(task.importance);
    setFormError("");
    setError("");
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditingTask(null);
  }

  async function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setFormError("제목을 입력해 주세요.");
      return;
    }
    if (cleanTitle.length > 200) {
      setFormError("제목은 200자 이내로 입력해 주세요.");
      return;
    }

    setIsSaving(true);
    setFormError("");
    setError("");

    try {
      if (editingTask) {
        const { data, error: updateError } = await supabase
          .from("tasks")
          .update({ title: cleanTitle, importance })
          .eq("id", editingTask.id)
          .select("id, user_id, title, importance, status, created_at")
          .single();

        if (updateError) throw updateError;
        setTasks((current) =>
          current.map((task) => (task.id === editingTask.id ? data : task)),
        );
        setNotice("할 일을 수정했어요.");
      } else {
        const { data, error: insertError } = await supabase
          .from("tasks")
          .insert({ title: cleanTitle, importance, status: "todo" })
          .select("id, user_id, title, importance, status, created_at")
          .single();

        if (insertError) throw insertError;
        setTasks((current) => [...current, data]);
        setNotice("새 할 일을 추가했어요.");
      }
      closeDialog();
    } catch (saveError) {
      setFormError(
        `저장하지 못했어요. ${getErrorMessage(saveError)}`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function moveTask(taskId: string, status: TaskStatus) {
    setActiveDrop(null);
    setError("");
    setNotice("");
    const movingTask = tasks.find((task) => task.id === taskId);
    if (!movingTask || movingTask.status === status) return;

    const previousStatus = movingTask.status;
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status } : task)),
    );

    const { error: updateError } = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", taskId)
      .select("id")
      .single();

    if (updateError) {
      setTasks((current) =>
        current.map((task) =>
          task.id === taskId ? { ...task, status: previousStatus } : task,
        ),
      );
      setError(`단계를 저장하지 못했어요. ${getErrorMessage(updateError)}`);
      return;
    }

    const destination = columns.find((column) => column.status === status)?.title;
    setNotice(`“${movingTask.title}” 할 일을 ${destination} 단계로 옮겼어요.`);
  }

  async function deleteTask(task: Task) {
    const confirmed = window.confirm(`“${task.title}” 할 일을 삭제할까요?`);
    if (!confirmed) return;

    setError("");
    setNotice("");
    setTasks((current) => current.filter((item) => item.id !== task.id));

    const { error: deleteError } = await supabase
      .from("tasks")
      .delete()
      .eq("id", task.id)
      .select("id")
      .single();

    if (deleteError) {
      setTasks((current) =>
        current.some((item) => item.id === task.id)
          ? current
          : [...current, task].sort((a, b) => a.created_at.localeCompare(b.created_at)),
      );
      setError(`삭제하지 못했어요. ${getErrorMessage(deleteError)}`);
      return;
    }
    setNotice("할 일을 삭제했어요.");
  }

  function handleDragStart(event: React.DragEvent<HTMLElement>, taskId: string) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", taskId);
    setNotice("");
  }

  function handleDrop(event: React.DragEvent<HTMLElement>, status: TaskStatus) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain");
    setActiveDrop(null);
    if (taskId) void moveTask(taskId, status);
  }

  const totalTasks = tasks.length;

  return (
    <main className="task-app">
      <header className="task-topbar">
        <Link className="task-brand" href="/" aria-label="할 일 보드 홈">
          <span className="task-brand-mark" aria-hidden="true">
            <Check size={17} strokeWidth={2.5} />
          </span>
          <span>할 일 보드</span>
        </Link>
        <div className="task-account">
          <span className="task-avatar" aria-hidden="true">
            {email.slice(0, 1).toUpperCase()}
          </span>
          <span className="task-account-email" title={email}>
            {email}
          </span>
          <form action="/auth/logout" method="post">
            <Button type="submit" variant="ghost" size="sm" className="task-logout">
              로그아웃
            </Button>
          </form>
        </div>
      </header>

      <div className="task-main">
        <div className="task-heading-row">
          <div>
            <p className="task-eyebrow">내 작업 공간</p>
            <h1>내 할 일</h1>
            <p className="task-subtitle">
              {totalTasks === 0
                ? "작은 일부터 하나씩 시작해 보세요."
                : `할 일 ${totalTasks}개를 진행 단계별로 정리했어요.`}
            </p>
          </div>
          <Button onClick={openCreateDialog} className="task-add-button">
            <Plus aria-hidden="true" size={17} />
            새 할 일
          </Button>
        </div>

        {error && (
          <div className="task-alert" role="alert">
            <span>{error}</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => window.location.reload()}
            >
              다시 불러오기
            </Button>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {notice}
        </p>

        <section className="task-columns" aria-label="할 일 칸반 보드">
          {columns.map((column) => {
            const columnTasks = tasks.filter(
              (task) => task.status === column.status,
            );
            return (
              <section
                className={`task-column${activeDrop === column.status ? " is-drop-target" : ""}`}
                key={column.status}
                aria-labelledby={`column-${column.status}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  setActiveDrop(column.status);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setActiveDrop(null);
                  }
                }}
                onDrop={(event) => handleDrop(event, column.status)}
              >
                <div className="task-column-header">
                  <h2 id={`column-${column.status}`}>
                    <span className={`task-status-dot ${column.status}`} aria-hidden="true" />
                    {column.title}
                  </h2>
                  <span className="task-count" aria-label={`할 일 ${columnTasks.length}개`}>
                    {columnTasks.length}
                  </span>
                </div>
                <div className="task-drop-zone">
                  {columnTasks.map((task) => (
                    <article
                      className="task-card"
                      key={task.id}
                      draggable
                      onDragStart={(event) => handleDragStart(event, task.id)}
                      onDragEnd={() => setActiveDrop(null)}
                      aria-label={`${task.title}, 중요도 ${task.importance === "high" ? "높음" : "보통"}`}
                    >
                      <GripVertical className="task-grip" size={17} aria-hidden="true" />
                      <div className="task-card-content">
                        <p className="task-card-title">{task.title}</p>
                        <span
                          className={`task-priority ${task.importance === "high" ? "high" : "normal"}`}
                        >
                          <span className="task-priority-dot" aria-hidden="true" />
                          중요도 · {task.importance === "high" ? "높음" : "보통"}
                        </span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="task-menu-trigger"
                            aria-label={`${task.title} 메뉴`}
                          >
                            <MoreHorizontal size={18} aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-44">
                          <DropdownMenuItem onSelect={() => openEditDialog(task)}>
                            제목·중요도 수정
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel>단계 이동</DropdownMenuLabel>
                          {columns.map((destination) => (
                            <DropdownMenuItem
                              key={destination.status}
                              disabled={destination.status === task.status}
                              onSelect={() => void moveTask(task.id, destination.status)}
                            >
                              {destination.title}로 이동
                            </DropdownMenuItem>
                          ))}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onSelect={() => void deleteTask(task)}
                          >
                            삭제
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </article>
                  ))}
                  {columnTasks.length === 0 && (
                    <div className="task-empty-column">
                      <span>{activeDrop === column.status ? "여기에 놓기" : "아직 할 일이 없어요"}</span>
                      {column.status === "todo" && !activeDrop && (
                        <button type="button" onClick={openCreateDialog}>
                          첫 할 일 추가하기
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </section>
        <p className="task-board-hint">
          카드를 드래그해 단계를 바꾸거나, 카드 메뉴에서 이동할 수 있어요.
        </p>
      </div>

      {dialogOpen && (
        <div
          className="task-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) closeDialog();
          }}
        >
          <section
            aria-labelledby="task-dialog-title"
            aria-modal="true"
            className="task-dialog"
            role="dialog"
          >
            <div className="task-dialog-heading">
              <div>
                <p className="task-eyebrow">내 할 일</p>
                <h2 id="task-dialog-title">
                  {editingTask ? "할 일 수정" : "새 할 일"}
                </h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="닫기"
                disabled={isSaving}
                onClick={closeDialog}
              >
                <X size={18} aria-hidden="true" />
              </Button>
            </div>
            <form onSubmit={saveTask}>
              <div className="task-form-field">
                <Label htmlFor="task-title">제목</Label>
                <Input
                  ref={titleInput}
                  id="task-title"
                  autoComplete="off"
                  maxLength={200}
                  placeholder="예: 회의 자료 정리"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  aria-describedby={formError ? "task-form-error" : undefined}
                  required
                />
                <span className="task-character-count">{title.length}/200</span>
              </div>
              <div className="task-form-field">
                <Label htmlFor="task-importance">중요도</Label>
                <select
                  id="task-importance"
                  className="task-select"
                  value={importance}
                  onChange={(event) =>
                    setImportance(event.target.value as TaskImportance)
                  }
                >
                  <option value="normal">보통</option>
                  <option value="high">높음</option>
                </select>
              </div>
              {formError && (
                <p className="task-form-error" id="task-form-error" role="alert">
                  {formError}
                </p>
              )}
              <div className="task-dialog-actions">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={closeDialog}
                >
                  취소
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "저장 중…" : editingTask ? "저장" : "추가하기"}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
