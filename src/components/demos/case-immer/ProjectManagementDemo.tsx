import React, { useReducer, useState } from 'react';
import { produce } from 'immer';

// 深层嵌套状态结构
interface User {
  id: string;
  profile: {
    name: string;
    email: string;
    avatar: string;
    settings: {
      theme: 'light' | 'dark';
      notifications: {
        email: boolean;
        push: boolean;
        sms: boolean;
      };
      preferences: {
        language: string;
        timezone: string;
        workingHours: {
          start: string;
          end: string;
        };
      };
    };
  };
}

interface Subtask {
  id: string;
  text: string;
  done: boolean;
  priority: 'low' | 'medium' | 'high';
  assignee?: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  subtasks: Subtask[];
  assignee: string;
  tags: string[];
  dueDate?: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'archived' | 'completed';
  tasks: Task[];
  members: string[];
  settings: {
    isPublic: boolean;
    allowComments: boolean;
    autoAssign: boolean;
  };
}

interface AppState {
  user: User;
  projects: Project[];
  activeProjectId: string | null;
  ui: {
    selectedTaskId: string | null;
    editingTaskId: string | null;
    isModalOpen: boolean;
    filter: {
      status: string[];
      priority: string[];
      assignee: string[];
    };
    theme: 'light' | 'dark';
  };
}

// 复杂的 Action 类型
type AppAction =
  | { type: 'SET_USER_THEME'; payload: 'light' | 'dark' }
  | { type: 'UPDATE_USER_PROFILE'; payload: Partial<User['profile']> }
  | { type: 'TOGGLE_NOTIFICATION'; payload: { type: keyof User['profile']['settings']['notifications'] } }
  | { type: 'CREATE_PROJECT'; payload: Omit<Project, 'id' | 'tasks'> }
  | { type: 'UPDATE_PROJECT'; payload: { projectId: string; updates: Partial<Project> } }
  | { type: 'DELETE_PROJECT'; payload: { projectId: string } }
  | { type: 'SET_ACTIVE_PROJECT'; payload: { projectId: string } }
  | { type: 'ADD_TASK_TO_PROJECT'; payload: { projectId: string; task: Omit<Task, 'id'> } }
  | { type: 'UPDATE_TASK'; payload: { projectId: string; taskId: string; updates: Partial<Task> } }
  | { type: 'MOVE_TASK'; payload: { projectId: string; taskId: string; newStatus: Task['status'] } }
  | { type: 'ADD_SUBTASK'; payload: { projectId: string; taskId: string; subtask: Omit<Subtask, 'id'> } }
  | { type: 'TOGGLE_SUBTASK'; payload: { projectId: string; taskId: string; subtaskId: string } }
  | { type: 'UPDATE_SUBTASK'; payload: { projectId: string; taskId: string; subtaskId: string; updates: Partial<Subtask> } }
  | { type: 'DELETE_TASK'; payload: { projectId: string; taskId: string } }
  | { type: 'SET_FILTER'; payload: { filter: Partial<AppState['ui']['filter']> } }
  | { type: 'SET_SELECTED_TASK'; payload: { taskId: string | null } }
  | { type: 'TOGGLE_MODAL' };

// 复杂的 reducer 处理深层嵌套状态
const appReducer = produce((draft: AppState, action: AppAction) => {
  switch (action.type) {
    case 'SET_USER_THEME':
      // 同时更新用户设置和 UI 主题
      draft.user.profile.settings.theme = action.payload;
      draft.ui.theme = action.payload;
      break;

    case 'UPDATE_USER_PROFILE':
      Object.assign(draft.user.profile, action.payload);
      break;

    case 'TOGGLE_NOTIFICATION':
      const notificationType = action.payload.type;
      draft.user.profile.settings.notifications[notificationType] =
        !draft.user.profile.settings.notifications[notificationType];
      break;

    case 'CREATE_PROJECT':
      const newProject: Project = {
        ...action.payload,
        id: `project_${Date.now()}`,
        tasks: [],
      };
      draft.projects.push(newProject);
      draft.activeProjectId = newProject.id;
      break;

    case 'UPDATE_PROJECT':
      const projectIndex = draft.projects.findIndex(p => p.id === action.payload.projectId);
      if (projectIndex >= 0) {
        Object.assign(draft.projects[projectIndex], action.payload.updates);
      }
      break;

    case 'DELETE_PROJECT':
      draft.projects = draft.projects.filter(p => p.id !== action.payload.projectId);
      if (draft.activeProjectId === action.payload.projectId) {
        draft.activeProjectId = draft.projects.length > 0 ? draft.projects[0].id : null;
      }
      break;

    case 'SET_ACTIVE_PROJECT':
      draft.activeProjectId = action.payload.projectId;
      // 清除选中的任务
      draft.ui.selectedTaskId = null;
      draft.ui.editingTaskId = null;
      break;

    case 'ADD_TASK_TO_PROJECT':
      const project = draft.projects.find(p => p.id === action.payload.projectId);
      if (project) {
        const newTask: Task = {
          ...action.payload.task,
          id: `task_${Date.now()}`,
        };
        project.tasks.push(newTask);
      }
      break;

    case 'UPDATE_TASK':
      const targetProject = draft.projects.find(p => p.id === action.payload.projectId);
      if (targetProject) {
        const task = targetProject.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          Object.assign(task, action.payload.updates);
        }
      }
      break;

    case 'MOVE_TASK':
      const moveProject = draft.projects.find(p => p.id === action.payload.projectId);
      if (moveProject) {
        const task = moveProject.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          task.status = action.payload.newStatus;
          // 自动更新相关状态
          if (action.payload.newStatus === 'done') {
            task.subtasks.forEach(subtask => {
              subtask.done = true;
            });
          }
        }
      }
      break;

    case 'ADD_SUBTASK':
      const subtaskProject = draft.projects.find(p => p.id === action.payload.projectId);
      if (subtaskProject) {
        const task = subtaskProject.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          const newSubtask: Subtask = {
            ...action.payload.subtask,
            id: `subtask_${Date.now()}`,
          };
          task.subtasks.push(newSubtask);
        }
      }
      break;

    case 'TOGGLE_SUBTASK':
      const toggleProject = draft.projects.find(p => p.id === action.payload.projectId);
      if (toggleProject) {
        const task = toggleProject.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          const subtask = task.subtasks.find(st => st.id === action.payload.subtaskId);
          if (subtask) {
            subtask.done = !subtask.done;
            // 自动更新任务状态
            const allDone = task.subtasks.every(st => st.done);
            const anyInProgress = task.subtasks.some(st => !st.done);

            if (allDone && task.subtasks.length > 0) {
              task.status = 'done';
            } else if (anyInProgress && task.status === 'todo') {
              task.status = 'in_progress';
            }
          }
        }
      }
      break;

    case 'UPDATE_SUBTASK':
      const updateProject = draft.projects.find(p => p.id === action.payload.projectId);
      if (updateProject) {
        const task = updateProject.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          const subtask = task.subtasks.find(st => st.id === action.payload.subtaskId);
          if (subtask) {
            Object.assign(subtask, action.payload.updates);
          }
        }
      }
      break;

    case 'DELETE_TASK':
      const deleteProject = draft.projects.find(p => p.id === action.payload.projectId);
      if (deleteProject) {
        deleteProject.tasks = deleteProject.tasks.filter(t => t.id !== action.payload.taskId);
        // 清除相关 UI 状态
        if (draft.ui.selectedTaskId === action.payload.taskId) {
          draft.ui.selectedTaskId = null;
        }
        if (draft.ui.editingTaskId === action.payload.taskId) {
          draft.ui.editingTaskId = null;
        }
      }
      break;

    case 'SET_FILTER':
      Object.assign(draft.ui.filter, action.payload.filter);
      break;

    case 'SET_SELECTED_TASK':
      draft.ui.selectedTaskId = action.payload.taskId;
      draft.ui.editingTaskId = null;
      break;

    case 'TOGGLE_MODAL':
      draft.ui.isModalOpen = !draft.ui.isModalOpen;
      break;

    default:
      break;
  }
});

const initialState: AppState = {
  user: {
    id: 'user_1',
    profile: {
      name: 'John Doe',
      email: 'john@example.com',
      avatar: '👤',
      settings: {
        theme: 'light',
        notifications: {
          email: true,
          push: true,
          sms: false,
        },
        preferences: {
          language: 'zh-CN',
          timezone: 'Asia/Shanghai',
          workingHours: {
            start: '09:00',
            end: '18:00',
          },
        },
      },
    },
  },
  projects: [
    {
      id: 'project_1',
      name: '网站重构项目',
      description: '使用 React + TypeScript 重构现有网站',
      status: 'active',
      members: ['John Doe', 'Jane Smith'],
      settings: {
        isPublic: false,
        allowComments: true,
        autoAssign: false,
      },
      tasks: [
        {
          id: 'task_1',
          title: '搭建开发环境',
          description: '配置 webpack, babel, typescript 等工具',
          status: 'done',
          priority: 'high',
          assignee: 'John Doe',
          tags: ['setup', 'config'],
          dueDate: '2025-10-01',
          subtasks: [
            {
              id: 'subtask_1',
              text: '配置 webpack',
              done: true,
              priority: 'high',
              assignee: 'John Doe',
            },
            {
              id: 'subtask_2',
              text: '配置 TypeScript',
              done: true,
              priority: 'medium',
              assignee: 'John Doe',
            },
          ],
        },
        {
          id: 'task_2',
          title: '实现用户认证',
          description: '包括登录、注册、密码重置功能',
          status: 'in_progress',
          priority: 'high',
          assignee: 'Jane Smith',
          tags: ['auth', 'security'],
          dueDate: '2025-10-15',
          subtasks: [
            {
              id: 'subtask_3',
              text: '设计登录界面',
              done: true,
              priority: 'medium',
              assignee: 'Jane Smith',
            },
            {
              id: 'subtask_4',
              text: '实现 JWT 认证',
              done: false,
              priority: 'high',
              assignee: 'Jane Smith',
            },
            {
              id: 'subtask_5',
              text: '添加密码重置功能',
              done: false,
              priority: 'medium',
            },
          ],
        },
      ],
    },
  ],
  activeProjectId: 'project_1',
  ui: {
    selectedTaskId: null,
    editingTaskId: null,
    isModalOpen: false,
    filter: {
      status: [],
      priority: [],
      assignee: [],
    },
    theme: 'light',
  },
};

const ProjectManagementDemo: React.FC = () => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newSubtaskText, setNewSubtaskText] = useState('');

  const activeProject = state.projects.find(p => p.id === state.activeProjectId);
  const selectedTask = activeProject?.tasks.find(t => t.id === state.ui.selectedTaskId);

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'todo': return 'text-gray-600 bg-gray-50';
      case 'in_progress': return 'text-blue-600 bg-blue-50';
      case 'review': return 'text-purple-600 bg-purple-50';
      case 'done': return 'text-green-600 bg-green-50';
    }
  };

  const addTask = () => {
    if (!activeProject || !newTaskTitle.trim()) return;

    dispatch({
      type: 'ADD_TASK_TO_PROJECT',
      payload: {
        projectId: activeProject.id,
        task: {
          title: newTaskTitle,
          description: '',
          status: 'todo',
          priority: 'medium',
          assignee: state.user.profile.name,
          tags: [],
          subtasks: [],
        },
      },
    });
    setNewTaskTitle('');
  };

  const addSubtask = (taskId: string) => {
    if (!activeProject || !newSubtaskText.trim()) return;

    dispatch({
      type: 'ADD_SUBTASK',
      payload: {
        projectId: activeProject.id,
        taskId,
        subtask: {
          text: newSubtaskText,
          done: false,
          priority: 'medium',
          assignee: state.user.profile.name,
        },
      },
    });
    setNewSubtaskText('');
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      state.ui.theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-6">
        {/* 用户设置区域 */}
        <div className={`mb-6 p-4 rounded-lg ${
          state.ui.theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        } shadow-sm`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{state.user.profile.avatar}</span>
              <div>
                <h2 className="font-semibold">{state.user.profile.name}</h2>
                <p className="text-sm opacity-70">{state.user.profile.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <span>主题:</span>
                <select
                  value={state.user.profile.settings.theme}
                  onChange={(e) => dispatch({
                    type: 'SET_USER_THEME',
                    payload: e.target.value as 'light' | 'dark'
                  })}
                  className={`px-3 py-1 rounded border ${
                    state.ui.theme === 'dark'
                      ? 'bg-gray-700 border-gray-600'
                      : 'bg-white border-gray-300'
                  }`}
                >
                  <option value="light">浅色</option>
                  <option value="dark">深色</option>
                </select>
              </label>

              <div className="flex gap-2">
                {Object.entries(state.user.profile.settings.notifications).map(([key, enabled]) => (
                  <label key={key} className="flex items-center gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => dispatch({
                        type: 'TOGGLE_NOTIFICATION',
                        payload: { type: key as keyof User['profile']['settings']['notifications'] }
                      })}
                      className="rounded"
                    />
                    <span className="capitalize">{key}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 项目选择和信息 */}
        <div className={`mb-6 p-4 rounded-lg ${
          state.ui.theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        } shadow-sm`}>
          <div className="flex items-center justify-between mb-4">
            <select
              value={state.activeProjectId || ''}
              onChange={(e) => dispatch({
                type: 'SET_ACTIVE_PROJECT',
                payload: { projectId: e.target.value }
              })}
              className={`px-4 py-2 rounded-lg border font-medium ${
                state.ui.theme === 'dark'
                  ? 'bg-gray-700 border-gray-600'
                  : 'bg-white border-gray-300'
              }`}
            >
              {state.projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                activeProject?.status === 'active' ? 'text-green-600 bg-green-50' :
                activeProject?.status === 'completed' ? 'text-blue-600 bg-blue-50' :
                'text-gray-600 bg-gray-50'
              }`}>
                {activeProject?.status}
              </span>
              <span className="text-sm opacity-70">
                成员: {activeProject?.members.join(', ')}
              </span>
            </div>
          </div>

          {activeProject && (
            <p className="opacity-70">{activeProject.description}</p>
          )}
        </div>

        {/* 添加任务 */}
        <div className={`mb-6 p-4 rounded-lg ${
          state.ui.theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        } shadow-sm`}>
          <div className="flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
              placeholder="添加新任务..."
              className={`flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                state.ui.theme === 'dark'
                  ? 'bg-gray-700 border-gray-600'
                  : 'bg-white border-gray-300'
              }`}
            />
            <button
              onClick={addTask}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              添加任务
            </button>
          </div>
        </div>

        {/* 任务列表 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 任务卡片 */}
          <div className="lg:col-span-2 space-y-4">
            {activeProject?.tasks.map(task => (
              <div
                key={task.id}
                className={`p-4 rounded-lg border-l-4 cursor-pointer transition-all ${
                  state.ui.selectedTaskId === task.id
                    ? 'border-l-blue-500 shadow-md'
                    : 'border-l-gray-300'
                } ${
                  state.ui.theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                } shadow-sm hover:shadow-md`}
                onClick={() => dispatch({
                  type: 'SET_SELECTED_TASK',
                  payload: { taskId: task.id }
                })}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{task.title}</h3>
                    {task.description && (
                      <p className="text-sm opacity-70 mb-2">{task.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="opacity-70">负责人: {task.assignee}</span>
                    {task.dueDate && (
                      <span className="opacity-70">截止: {task.dueDate}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {['todo', 'in_progress', 'review', 'done'].map(status => (
                      <button
                        key={status}
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch({
                            type: 'MOVE_TASK',
                            payload: {
                              projectId: activeProject.id,
                              taskId: task.id,
                              newStatus: status as Task['status']
                            }
                          });
                        }}
                        className={`px-2 py-1 rounded text-xs transition-colors ${
                          task.status === status
                            ? 'bg-blue-500 text-white'
                            : state.ui.theme === 'dark'
                              ? 'bg-gray-700 hover:bg-gray-600'
                              : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 标签 */}
                {task.tags.length > 0 && (
                  <div className="flex gap-1 mt-2">
                    {task.tags.map(tag => (
                      <span
                        key={tag}
                        className={`px-2 py-1 rounded text-xs ${
                          state.ui.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                        }`}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* 进度条 */}
                {task.subtasks.length > 0 && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>子任务进度</span>
                      <span>
                        {task.subtasks.filter(st => st.done).length} / {task.subtasks.length}
                      </span>
                    </div>
                    <div className={`w-full h-2 rounded-full ${
                      state.ui.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                    }`}>
                      <div
                        className="h-2 bg-blue-500 rounded-full transition-all"
                        style={{
                          width: `${(task.subtasks.filter(st => st.done).length / task.subtasks.length) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 任务详情面板 */}
          <div className={`p-4 rounded-lg ${
            state.ui.theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          } shadow-sm h-fit`}>
            {selectedTask ? (
              <div>
                <h3 className="font-semibold mb-4">任务详情</h3>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">子任务</h4>
                    <div className="space-y-2">
                      {selectedTask.subtasks.map(subtask => (
                        <div key={subtask.id} className="flex items-center gap-2 p-2 rounded">
                          <input
                            type="checkbox"
                            checked={subtask.done}
                            onChange={() => dispatch({
                              type: 'TOGGLE_SUBTASK',
                              payload: {
                                projectId: activeProject!.id,
                                taskId: selectedTask.id,
                                subtaskId: subtask.id
                              }
                            })}
                            className="rounded"
                          />
                          <span className={`flex-1 ${subtask.done ? 'line-through opacity-50' : ''}`}>
                            {subtask.text}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor(subtask.priority)}`}>
                            {subtask.priority}
                          </span>
                        </div>
                      ))}

                      <div className="flex gap-2 mt-3">
                        <input
                          type="text"
                          value={newSubtaskText}
                          onChange={(e) => setNewSubtaskText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && addSubtask(selectedTask.id)}
                          placeholder="添加子任务..."
                          className={`flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            state.ui.theme === 'dark'
                              ? 'bg-gray-700 border-gray-600'
                              : 'bg-white border-gray-300'
                          }`}
                        />
                        <button
                          onClick={() => addSubtask(selectedTask.id)}
                          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">任务信息</h4>
                    <div className="space-y-2 text-sm">
                      <div>负责人: {selectedTask.assignee}</div>
                      <div>优先级: {selectedTask.priority}</div>
                      <div>状态: {selectedTask.status}</div>
                      {selectedTask.dueDate && <div>截止日期: {selectedTask.dueDate}</div>}
                    </div>
                  </div>

                  <button
                    onClick={() => dispatch({
                      type: 'DELETE_TASK',
                      payload: {
                        projectId: activeProject!.id,
                        taskId: selectedTask.id
                      }
                    })}
                    className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                  >
                    删除任务
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 opacity-50">
                选择一个任务查看详情
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectManagementDemo;