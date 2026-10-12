import { createSlice } from '@reduxjs/toolkit'

const VehicleDetails = createSlice({
    name: 'vehicleDetails',
    initialState: {
        make: "",
        model: "",
        year: "",
        variant: "",
        fuel: "",
        color: ""
    },
    reducers: {
        addVehicleDetails: (state, action) => {
            const {
                make,
                model,
                year,
                variant,
                fuel,
                color
            } = action.payload;

            state.make = make;
            state.model = model;
            state.year = year;
            state.variant = variant;
            state.fuel = fuel;
            state.color = color;
        },
        removeVehicleDetails: (state, action) => {
            state.make = ""
            state.model = ""
            state.year = ""
            state.variant = ""
            state.fuel = ""
            state.color = ""
        }
    }
})

export const { addVehicleDetails, removeVehicleDetails } = VehicleDetails.actions;
export default VehicleDetails.reducer;