import { createSlice } from '@reduxjs/toolkit'

const AddCollPart = createSlice({
    name: 'addCollPart',
    initialState: {
        classsideMap: {
            "st12": 'Right Front',
            "st11": 'Front',
            "st13": 'Left Front',
            "st14": 'Right',
            "st15": 'Left',
            "st22": 'Roof',
            "st16": 'Back Right',
            "backSec": 'Back',
            "st17": 'Back Left'
        },
        collisionArray: [],
    },
    reducers: {
        addCollPart: (state, action) => {
            const {
                partClass
            } = action.payload;
            state.collisionArray = partClass
        },
        removeCollPart: (state, action) => {
            state.collisionArray = []
        }
    }
})

export const { addCollPart, removeCollPart } = AddCollPart.actions;
export default AddCollPart.reducer;