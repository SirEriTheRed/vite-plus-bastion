// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

export interface Task {
  id: number;
  title: string;
  priorityId: number;
  description: string;
  tagsIds?: number[];
  dueDate?: string;
  messagesIds?: number[];
  subTasksIds?: number[];
  attributedUsersIds?: number[];
}

export interface Tag {
  id: number;
  color: string;
  label: string;
}

export type Priority = Tag;

export interface Message {
  id: number;
  authorId: number;
  content: string;
}

export interface SubTask {
  id: number;
  text: string;
  done: boolean;
}

export interface TaskColumn {
  title: string;
  tasks: Task[];
}

export interface Project {
  id: number;
  title: string;
  columns: TaskColumn[];
}
