import React, { useState, useReducer } from "react";
import { produce } from "immer";
type TodoItem = {
  text: string;
  done: boolean;
};
type TodoAction =
  | { type: "add"; payload: TodoItem }
  | { type: "toggle"; payload: { index: number } }
  | { type: "edit"; payload: { index: number; text: string } }
  | { type: "delete"; payload: { index: number } };
const todoReducer = produce((drafts: TodoItem[], action: TodoAction) => {
  switch (action.type) {
    case "add":
      drafts.push(action.payload);
      break;
    case "toggle":
      const todo = drafts[action.payload.index];
      if (todo) {
        todo.done = !todo.done;
      }
      break;
    case "edit":
      const todoToEdit = drafts[action.payload.index];
      if (todoToEdit) {
        todoToEdit.text = action.payload.text;
      }
      break;
    case "delete":
      drafts.splice(action.payload.index, 1);
      break;
    default:
      break;
  }
});
const ImmerDemo: React.FC = () => {
  const [inputValue, setInputValue] = useState("");
  const [todos, dispatchTodo] = useReducer(todoReducer, [
    { text: "Learn TypeScript", done: true },
    { text: "Try Immer", done: false },
  ]);
  const addItem = () => {
    if (inputValue.trim() === "") return;
    dispatchTodo({ type: "add", payload: { text: inputValue, done: false } });
    setInputValue("");
  };
  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h4 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Immer Todo Demo
      </h4>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
          placeholder="Enter a new todo..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={addItem}
          className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
        >
          Add Todo
        </button>
      </div>

      <div className="space-y-3">
        {todos.map((todo, index) => (
          <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors duration-150">
            <input
              type="checkbox"
              checked={todo.done}
              onChange={() =>
                dispatchTodo({ type: "toggle", payload: { index } })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span
              className={`flex-1 ${
                todo.done
                  ? "line-through text-gray-500"
                  : "text-gray-800"
              }`}
            >
              {todo.text}
            </span>
            <button className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors duration-150">
              Edit
            </button>
            <button
              onClick={() =>
                dispatchTodo({ type: "delete", payload: { index } })
              }
              className="px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors duration-150"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {todos.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No todos yet. Add one above!
        </div>
      )}
    </div>
  );
};

export default ImmerDemo;
