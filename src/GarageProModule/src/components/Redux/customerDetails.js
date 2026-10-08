import { createSlice } from '@reduxjs/toolkit'

const CustomerDetails = createSlice({
    name: 'customerDetails',
    initialState: {
        custName: "",
        mobile: "",
        altMob: "",
        email: "",
        flat: "",
        colony: "",
        town: "",
        state: "",
        pin: "",
        dateOfDelivery: "",
        advanceAmount: "",
        carForSale: "",
    },
    reducers: {
        addCustomerDetails: (state, action) => {
            const {
                custNameValue,
                mobileNoValue,
                altmobileNoValue,
                emailValue,
                flatValue,
                locationValue,
                cityValue,
                stateValue,
                pinValue,
                dateValue, advanceAmountChecked, carForSaleChecked
            } = action.payload;

            state.custName = custNameValue;
            state.mobile = mobileNoValue;
            state.altMob = altmobileNoValue;
            state.email = emailValue;
            state.flat = flatValue;
            state.colony = locationValue;
            state.town = cityValue;
            state.state = stateValue;
            state.pin = pinValue;
            state.dateOfDelivery = dateValue;
            state.advanceAmount = advanceAmountChecked;
            state.carForSale = carForSaleChecked;
        },
        removeCustomerDetails: (state, action) => {
            state.custName = ""
            state.mobile = ""
            state.altMob = ""
            state.email = ""
            state.flat = ""
            state.colony = ""
            state.town = ""
            state.state = ""
            state.pin = ""
            state.dateOfDelivery = ""
            state.advanceAmount = ""
            state.carForSale = ""
        }
    }
})

export const { addCustomerDetails, removeCustomerDetails } = CustomerDetails.actions;
export default CustomerDetails.reducer;