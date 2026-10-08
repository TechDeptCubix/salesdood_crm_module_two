import { createSlice } from '@reduxjs/toolkit'

const AddEditedImages = createSlice({
    name: 'addEditedImages',
    initialState: {
        imageArray: [],
        estimation: "",
        insuranceClaim: ""
    },
    reducers: {
        addEditedImages: (state, action) => {
            const {
                editedImages, giveEstimation, insuranceClaim
            } = action.payload;
            state.imageArray = editedImages
            state.estimation = giveEstimation
            state.insuranceClaim = insuranceClaim
        },
        removeEditedImages: (state, action) => {
            state.imageArray = []
            state.estimation = ""
            state.insuranceClaim = ""
        }
    }
})

export const { addEditedImages, removeEditedImages } = AddEditedImages.actions;
export default AddEditedImages.reducer;