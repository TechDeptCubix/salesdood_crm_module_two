import { createSlice } from '@reduxjs/toolkit'

const AddAccessories = createSlice({
    name: 'addAccessories',
    initialState: {
        accessoryArray: []
    },
    reducers: {
        addAccessories: (state, action) => {
            const {
                selectedItems
            } = action.payload;
            state.accessoryArray = selectedItems
        },
        removeAccessories: (state, action) => {
            state.accessoryArray = []
        }
    }
})

export const { addAccessories, removeAccessories } = AddAccessories.actions;
export default AddAccessories.reducer;