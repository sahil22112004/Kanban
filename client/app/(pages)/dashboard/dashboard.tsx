'use client'

import { useDispatch, useSelector } from "react-redux"
import { AppDispatch, RootState } from '../../redux/store'
import './dashboard.css'
import { useEffect, useState, useRef } from "react"
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { TextField, Button, Typography } from '@mui/material'
import { io, Socket } from 'socket.io-client'
import { getAllTask } from "../../redux/slices/taskSlice"
import Autocomplete from '@mui/material/Autocomplete'
import { apiGetAllUser } from "../../services/authApi"
import { Draggable, Droppable } from 'react-drag-and-drop'
import { logout } from "@/app/redux/slices/authSlice"
import { signOut } from "firebase/auth"
import { auth } from "@/app/firebase/firebase"
import { useRouter } from "next/navigation"

export default function Dashboard() {

    const socketRef = useRef<Socket | null>(null)

    const router = useRouter();


    const [addTaskModal, setAddTaskModal] = useState(false)
    const [users, setUser] = useState<any[]>([])
    const [selectedUsers, setSelectedUsers] = useState<any>({})

    const dispatch = useDispatch<AppDispatch>()

    const { currentUser, isLoggedIn } = useSelector(
        (state: RootState) => state.auth
    )

    const { allTask } = useSelector(
        (state: RootState) => state.task
    )

    const getAllUser = async () => {
        const Users = await apiGetAllUser()
        setUser(Users)
    }

    const addTaskschema = z.object({
        taskTitle: z.string().trim().min(1),
        task: z.string().trim().min(10),
    })

    type addTaskInterface = z.infer<typeof addTaskschema>

    const { control, reset, handleSubmit, formState: { errors } } = useForm<addTaskInterface>({
        resolver: zodResolver(addTaskschema),
        defaultValues: { taskTitle: '', task: '' },
    })

    useEffect(() => {

        if (!isLoggedIn || !currentUser) return

        socketRef.current = io('http://localhost:3002', {
            transports: ['websocket']
        })

        socketRef.current.on('task_created', () => {
            dispatch(getAllTask('fetch task'))
        })

        socketRef.current.on('task_updated', () => {
            dispatch(getAllTask('fetch task'))
        })

        socketRef.current.on('task_assigned', () => {
            dispatch(getAllTask('fetch task'))
        })

        dispatch(getAllTask('fetch task'))
        getAllUser()

        return () => {
            socketRef.current?.disconnect()
        }

    }, [isLoggedIn, currentUser])

    const onSubmit = async (task: addTaskInterface) => {

        if (!socketRef.current) return

        if (currentUser?.role !== "admin") return

        socketRef.current.emit('create_task', { task })

        reset()
        setAddTaskModal(false)
    }

    const handleDrop = (data: any, status: string) => {

        const parsedData = JSON.parse(data.task)
        console.log("current user is ", currentUser?.firebase_id)
        console.log("drag and drop", parsedData)
        console.log('status is ', status)
        console.log("assign id id ",parsedData.assignTo.id)
        const taskId = parsedData.taskId
        const task_assignedTo = parsedData.assignTo.id

        if (currentUser?.id !== task_assignedTo) return

        socketRef.current?.emit('update_task', {
            taskId,
            status
        })
    }

    const handleAssign = (taskId: number) => {

        const user = selectedUsers[taskId]

        if (!user) return
        if (currentUser?.role !== "admin") return

        console.log("task id:", taskId)
        console.log("assign to:", user)

        socketRef.current?.emit('assign_task', {
            taskId,
            assignTo: user.firebase_id
        })
    }

    const handleUserSelect = (taskId: number, user: any) => {

        setSelectedUsers((prev: any) => ({
            ...prev,
            [taskId]: user
        }))
    }

    const handleLogout = async () => {
        dispatch(logout())
        await signOut(auth);
        router.push('./')
    }

    const renderTasks = (tasks: any[]) => {

        return tasks.map((task) => {

            const canDrag = task.assignTo === currentUser?.firebase_id

            return (
                <Draggable
                    key={task.id}
                    type="task"
                    data={JSON.stringify({
                        taskId: task.id,
                        assignTo: task.assignTo
                    })}
                    disabled={!canDrag}
                >

                    <div className="single-task-card">

                        <h3>{task.taskTitle}</h3>

                        <p>{task.task}</p>

                        {task.assignTo ?

                            <span>@{task.assignTo.email}</span>

                            : (currentUser?.role == 'admin') ?
                                <>
                                    <Autocomplete
                                        options={users}
                                        getOptionLabel={(option: any) => option.email}
                                        value={selectedUsers[task.id] || null}
                                        onChange={(e, value) => handleUserSelect(task.id, value)}
                                        fullWidth
                                        renderInput={(params) =>
                                            <TextField {...params} label="Assign user" />
                                        }
                                    />

                                    <Button
                                        variant="outlined"
                                        fullWidth
                                        onClick={() => handleAssign(task.id)}
                                    >
                                        Assign
                                    </Button>
                                </> :
                                <span>No One Assign</span>
                        }

                    </div>

                </Draggable>
            )
        })
    }

    const pendingTasks = allTask?.pending || []
    const inProgressTasks = allTask?.inProgress || []
    const blockedTasks = allTask?.blocked || []
    const inReviewTasks = allTask?.inReview || []
    const beingTestedTasks = allTask?.beingTested || []
    const completedTasks = allTask?.completed || []

    return (
        <>
            <header className="header">
                <h1>kanban </h1>
                {currentUser?.role}
                {currentUser?.email}

                {currentUser?.role == 'admin' && <button onClick={() => setAddTaskModal(true)}>Add Task</button>}

                <button onClick={() => handleLogout()}>Log out</button>



            </header>

            <main className="kanban-main-section">

                <Droppable types={['task']} onDrop={(data: any) => handleDrop(data, "pending")}>
                    <div className="taskcard">
                        <div className="taskcard-header">
                            <h1>To Do Section</h1>
                        </div>
                        <div className="assigned-task-section">
                            {renderTasks(pendingTasks)}
                        </div>
                    </div>
                </Droppable>

                <Droppable types={['task']} onDrop={(data: any) => handleDrop(data, "inProgress")}>
                    <div className="taskcard">
                        <div className="taskcard-header">
                            <h1>Doing Section</h1>
                        </div>
                        <div className="assigned-task-section">
                            {renderTasks(inProgressTasks)}
                        </div>
                    </div>
                </Droppable>

                <Droppable types={['task']} onDrop={(data: any) => handleDrop(data, "blocked")}>
                    <div className="taskcard">
                        <div className="taskcard-header">
                            <h1>Stand By Section</h1>
                        </div>
                        <div className="assigned-task-section">
                            {renderTasks(blockedTasks)}
                        </div>
                    </div>
                </Droppable>

                <Droppable types={['task']} onDrop={(data: any) => handleDrop(data, "inReview")}>
                    <div className="taskcard">
                        <div className="taskcard-header">
                            <h1>QC Section</h1>
                        </div>
                        <div className="assigned-task-section">
                            {renderTasks(inReviewTasks)}
                        </div>
                    </div>
                </Droppable>

                <Droppable types={['task']} onDrop={(data: any) => handleDrop(data, "beingTested")}>
                    <div className="taskcard">
                        <div className="taskcard-header">
                            <h1>QA Section</h1>
                        </div>
                        <div className="assigned-task-section">
                            {renderTasks(beingTestedTasks)}
                        </div>
                    </div>
                </Droppable>

                <Droppable types={['task']} onDrop={(data: any) => handleDrop(data, "completed")}>
                    <div className="taskcard">
                        <div className="taskcard-header">
                            <h1>Done Section</h1>
                        </div>
                        <div className="assigned-task-section">
                            {renderTasks(completedTasks)}
                        </div>
                    </div>
                </Droppable>

            </main>

            {addTaskModal &&
                <form className="add-Task-form" onSubmit={handleSubmit(onSubmit)}>

                    <Typography variant="h4">
                        Add Task
                    </Typography>

                    <Controller
                        name="taskTitle"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                {...field}
                                error={!!errors.taskTitle}
                                helperText={errors.taskTitle?.message}
                                label="Task Title"
                                variant="outlined"
                            />
                        )}
                    />

                    <Controller
                        name="task"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                {...field}
                                error={!!errors.task}
                                helperText={errors.task?.message}
                                label="Enter the Task"
                                variant="outlined"
                                multiline
                                rows={6}
                            />
                        )}
                    />

                    <div className="add-Task-Form-Buttons">

                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={() => setAddTaskModal(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            variant="outlined"
                            fullWidth
                        >
                            Add Task
                        </Button>

                    </div>

                </form>
            }
        </>
    )
}