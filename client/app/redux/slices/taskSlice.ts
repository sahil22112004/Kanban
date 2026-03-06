import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { current } from "@reduxjs/toolkit";
import { apiGetAllTask } from '@/app/services/taskApi';

export interface allTask {
    pending: [],
    inProgress: [],
    blocked: [],
    inReview: [],
    beingTested: [],
    completed: [],
}

interface taskState {
    loading: boolean;
    error: string | null;
    allTask: allTask | null

}

const initialState: taskState = {
    loading: false,
    error: null,
    allTask: null
};

export const getAllTask = createAsyncThunk(
    'getAllTask',
    async (task: any, { rejectWithValue }) => {
        try {
            return await apiGetAllTask();
        } catch (err: any) {
            console.log("this block work in slice")
            return rejectWithValue(err.message);
        }
    }
);


const taskSlice = createSlice({
    name: 'task',
    initialState,
    reducers: {

    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllTask.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllTask.fulfilled, (state, action) => {
                console.log("working login ", action.payload)
                state.loading = false;
                state.allTask = action.payload;
                state.error = null;

            })
            .addCase(getAllTask.rejected, (state, action: any) => {
                state.loading = false;
                state.error = action.payload;
            })

    },
});

export const {  } = taskSlice.actions;
export default taskSlice.reducer;
