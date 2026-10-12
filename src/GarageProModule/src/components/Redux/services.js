import { createSlice } from '@reduxjs/toolkit'

const AddServices = createSlice({
    name: 'addServices',
    initialState: {
        servicesArray: []
    },
    reducers: {
        addServices: (state, action) => {
            const {
                selectedItems
            } = action.payload;
            state.servicesArray = selectedItems
        },
        removeServices: (state, action) => {
            state.servicesArray = []
        }
    }
})

export const { addServices, removeServices } = AddServices.actions;
export default AddServices.reducer;