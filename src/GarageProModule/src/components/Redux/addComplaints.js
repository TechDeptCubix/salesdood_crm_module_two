import { createSlice } from '@reduxjs/toolkit'

const AddComplaints = createSlice({
    name: 'addComplaints',
    initialState: {
        complaintArray: []
    },
    reducers: {
        addComplaints: (state, action) => {
            const {
                cmplArray
            } = action.payload;
            state.complaintArray = cmplArray
        },
        removeComplaints: (state, action) => {
            state.complaintArray = []
        }
    }
})

export const { addComplaints, removeComplaints } = AddComplaints.actions;
export default AddComplaints.reducer;