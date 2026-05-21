import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import axios from "axios"
import toast, { Toaster } from "react-hot-toast"

import {
  CheckCircle2,
  Plus,
  Trash2,
  LayoutDashboard,
  Clock3,
  Sparkles,
  Search,
  Calendar,
  Flag,
  Pencil
} from "lucide-react"

function App() {

  const API = "http://127.0.0.1:5000"

  const [tasks, setTasks] = useState([])

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState("Medium")
  const [dueDate, setDueDate] = useState("")

  const [search, setSearch] = useState("")
  const [activePage, setActivePage] = useState("dashboard")
  const [loading, setLoading] = useState(true)

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") !== "light"
  )

  const [editingTask, setEditingTask] = useState(null)

  const user = {
    id: 1
  }

  useEffect(() => {

    fetchTasks()

  }, [])

  useEffect(() => {

    localStorage.setItem(
      "theme",
      darkMode ? "dark" : "light"
    )

  }, [darkMode])

  const fetchTasks = async () => {

    try {

      setLoading(true)

      const response = await axios.get(
        `${API}/tasks/${user.id}`
      )

      setTasks(response.data)

    } catch (error) {

      console.log(error)

      toast.error("Failed to load tasks")

    } finally {

      setLoading(false)

    }

  }

  const completedTasks = tasks.filter(
    task => task.status === "Completed"
  ).length

  const pendingTasks = tasks.filter(
    task => task.status === "Pending"
  ).length

  const productivity =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(search.toLowerCase())
  )

  const addTask = async () => {

    if (!title || !description) {

      toast.error("Please fill all fields")

      return

    }

    try {

      await axios.post(
        `${API}/add-task`,
        {
          title,
          description,
          priority,
          due_date: dueDate,
          user_id: user.id
        }
      )

      fetchTasks()

      setTitle("")
      setDescription("")
      setPriority("Medium")
      setDueDate("")

      toast.success("Task Added")

    } catch (error) {

      toast.error("Failed to add task")

    }

  }

  const deleteTask = async (id) => {

    try {

      await axios.delete(
        `${API}/delete-task/${id}`
      )

      setTasks(tasks.filter(task => task.id !== id))

      toast.success("Task Deleted")

    } catch (error) {

      toast.error("Delete Failed")

    }

  }

  const toggleTask = async (task) => {

    try {

      const updatedStatus =
        task.status === "Pending"
          ? "Completed"
          : "Pending"

      await axios.put(
        `${API}/update-task/${task.id}`,
        {
          status: updatedStatus
        }
      )

      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === task.id
            ? { ...t, status: updatedStatus }
            : t
        )
      )

      toast.success(
        updatedStatus === "Completed"
          ? "Task Completed"
          : "Task Reopened"
      )

    } catch (error) {

      toast.error("Update Failed")

    }

  }

  const saveEditedTask = async () => {

    try {

      await axios.put(
        `${API}/edit-task/${editingTask.id}`,
        editingTask
      )

      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === editingTask.id
            ? editingTask
            : task
        )
      )

      setEditingTask(null)

      toast.success("Task Updated")

    } catch (error) {

      toast.error("Update Failed")

    }

  }

  if (loading) {

    return (

      <div className="min-h-screen bg-black flex items-center justify-center text-white text-3xl font-bold">

        Loading...

      </div>

    )

  }

  return (

    <div className={`${darkMode ? "bg-black text-white" : "bg-gray-100 text-black"} min-h-screen flex`}>

      <Toaster position="top-right" />

      {/* SIDEBAR */}
      <div className="hidden md:flex flex-col w-72 bg-white/5 border-r border-white/10 p-6">

        <div className="flex items-center gap-4 mb-12">

          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-4 rounded-3xl">
            <CheckCircle2 size={30} />
          </div>

          <div>

            <h1 className="text-3xl font-bold">
              TaskFlow
            </h1>

            <p className="text-slate-400 text-sm">
              Productivity Suite
            </p>

          </div>

        </div>

        <div className="space-y-4">

          {[
            {
              name: "dashboard",
              icon: <LayoutDashboard />,
              label: "Dashboard"
            },
            {
              name: "recent",
              icon: <Clock3 />,
              label: "Recent Tasks"
            },
            {
              name: "productivity",
              icon: <Sparkles />,
              label: "Productivity"
            }
          ].map((item) => (

            <div
              key={item.name}
              onClick={() => setActivePage(item.name)}
              className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${
                activePage === item.name
                  ? "bg-cyan-500/20 border border-cyan-500/20"
                  : "hover:bg-white/5"
              }`}
            >

              {item.icon}

              <span>{item.label}</span>

            </div>

          ))}

        </div>

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="mt-10 bg-cyan-500/20 py-4 rounded-2xl"
        >
          {darkMode ? "Light Mode ☀️" : "Dark Mode 🌙"}
        </button>

      </div>

      {/* MAIN */}
      <div className="flex-1 p-6 md:p-10">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-10">

          <div>

            <p className="text-slate-500 mb-3">
              {new Date().toDateString()}
            </p>

            <h1 className="text-5xl font-bold">
              Welcome Back 👋
            </h1>

          </div>

          {activePage === "dashboard" && (

            <button
              onClick={addTask}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-4 rounded-2xl flex items-center gap-2"
            >

              <Plus size={20} />

              Add Task

            </button>

          )}

        </div>

        {/* DASHBOARD */}
        {activePage === "dashboard" && (

          <>
            {/* SEARCH */}
            <div className="mb-8 relative">

              <Search className="absolute left-4 top-4 text-slate-400" />

              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none"
              />

            </div>

            {/* CREATE TASK */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 mb-10">

              <div className="grid gap-4">

                <input
                  type="text"
                  placeholder="Task Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-black/30 border border-white/10 rounded-2xl p-4"
                />

                <textarea
                  placeholder="Task Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-black/30 border border-white/10 rounded-2xl p-4 min-h-[120px]"
                />

                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="bg-black/30 border border-white/10 rounded-2xl p-4"
                >

                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>

                </select>

                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="bg-black/30 border border-white/10 rounded-2xl p-4"
                />

              </div>

            </div>

            {/* TASKS */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

              {filteredTasks.map((task) => (

                <motion.div
                  key={task.id}
                  whileHover={{ y: -8 }}
                  className="bg-white/5 border border-white/10 rounded-3xl p-6"
                >

                  <div className="flex justify-between mb-4">

                    <div>

                      <h2 className="text-2xl font-semibold">
                        {task.title}
                      </h2>

                    </div>

                    <div className="flex gap-3">

                      <button
                        onClick={() => setEditingTask(task)}
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-red-400"
                      >
                        <Trash2 size={20} />
                      </button>

                    </div>

                  </div>

                  <div className="mt-4 space-y-4">

                    <p className="text-slate-400 leading-relaxed">
                      {task.description}
                    </p>

                    <div className="flex flex-wrap gap-2">

                      <span
                        className={`text-xs px-3 py-1 rounded-full ${
                          task.status === "Completed"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {task.status}
                      </span>

                      <span
                        className={`text-xs px-3 py-1 rounded-full ${
                          task.priority === "High"
                            ? "bg-red-500/20 text-red-400"
                            : task.priority === "Medium"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-green-500/20 text-green-400"
                        }`}
                      >
                        <Flag size={12} className="inline mr-1" />
                        {task.priority}
                      </span>

                    </div>

                    <div className="flex items-center gap-2 text-sm text-cyan-400">

                      <Calendar size={15} />

                      Due:
                      {
                        task.due_date
                          ? new Date(task.due_date).toLocaleDateString()
                          : " No Date"
                      }

                    </div>

                    <button
                      onClick={() => toggleTask(task)}
                      className={`w-full py-3 rounded-2xl transition-all ${
                        task.status === "Completed"
                          ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                          : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                      }`}
                    >

                      {task.status === "Completed"
                        ? "Undo Task"
                        : "Mark Completed"}

                    </button>

                  </div>

                </motion.div>

              ))}

            </div>
          </>
        )}

        {/* RECENT PAGE */}
        {activePage === "recent" && (

          <div>

            <h1 className="text-4xl font-bold mb-10">
              Recent Tasks
            </h1>

            <div className="space-y-5">

              {[...tasks].reverse().map((task) => (

                <div
                  key={task.id}
                  className="bg-white/5 border border-white/10 rounded-3xl p-6"
                >

                  <h2 className="text-2xl font-semibold">
                    {task.title}
                  </h2>

                  <p className="text-slate-400 mt-3">
                    {task.description}
                  </p>

                </div>

              ))}

            </div>

          </div>

        )}

        {/* PRODUCTIVITY */}
        {activePage === "productivity" && (

          <div>

            <h1 className="text-4xl font-bold mb-10">
              Productivity Insights
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              <div className="bg-white/5 border border-white/10 rounded-3xl p-6">

                <p className="text-slate-400 mb-3">
                  Completed Tasks
                </p>

                <h2 className="text-5xl font-bold text-green-400">
                  {completedTasks}
                </h2>

              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-6">

                <p className="text-slate-400 mb-3">
                  Pending Tasks
                </p>

                <h2 className="text-5xl font-bold text-yellow-400">
                  {pendingTasks}
                </h2>

              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-6">

                <p className="text-slate-400 mb-3">
                  Productivity
                </p>

                <h2 className="text-5xl font-bold text-cyan-400">
                  {productivity}%
                </h2>

              </div>

            </div>

          </div>

        )}

      </div>

      {/* EDIT MODAL */}
      {editingTask && (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

          <div className="bg-zinc-900 p-8 rounded-3xl w-[500px]">

            <h2 className="text-3xl font-bold mb-6">
              Edit Task
            </h2>

            <div className="grid gap-4">

              <input
                value={editingTask.title}
                onChange={(e) =>
                  setEditingTask({
                    ...editingTask,
                    title: e.target.value
                  })
                }
                className="bg-black/30 border border-white/10 rounded-2xl p-4"
              />

              <textarea
                value={editingTask.description}
                onChange={(e) =>
                  setEditingTask({
                    ...editingTask,
                    description: e.target.value
                  })
                }
                className="bg-black/30 border border-white/10 rounded-2xl p-4"
              />

            </div>

            <div className="flex gap-4 mt-6">

              <button
                onClick={saveEditedTask}
                className="bg-cyan-500 px-6 py-3 rounded-2xl"
              >
                Save
              </button>

              <button
                onClick={() => setEditingTask(null)}
                className="bg-red-500 px-6 py-3 rounded-2xl"
              >
                Cancel
              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  )

}

export default App