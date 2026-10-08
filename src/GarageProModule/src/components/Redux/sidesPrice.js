import { createSlice } from '@reduxjs/toolkit'

const AddSidePriceSlice = createSlice({
    name: 'addSidePrice',
    initialState: {
        leftPrices: {

        },
        rightPrices: {

        },
        frontPrices: {

        },
        backPrices: {

        }
    },
    reducers: {
        addLeftPrices: (state, action) => {
            const { priceObj } = action.payload
            state.leftPrices = priceObj
        },
        addRightPrices: (state, action) => {
            const { priceObj } = action.payload
            state.rightPrices = priceObj
        },
        addFrontPrices: (state, action) => {
            const { priceObj } = action.payload
            state.frontPrices = priceObj
        },
        addBackPrices: (state, action) => {
            const { priceObj } = action.payload
            state.backPrices = priceObj
        },
        removeSidePrices: (state, action) => {
            state.leftPrices = {}
            state.rightPrices = {}
            state.frontPrices = {}
            state.backPrices = {}
        }
    }
})

export const { addLeftPrices, addRightPrices, addFrontPrices, addBackPrices, removeSidePrices } = AddSidePriceSlice.actions;
export default AddSidePriceSlice.reducer;