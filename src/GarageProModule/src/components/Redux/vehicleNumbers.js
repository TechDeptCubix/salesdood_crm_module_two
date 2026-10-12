import { createSlice } from '@reduxjs/toolkit'

const VehicleNumberSlice = createSlice({
    name: 'vehicleNumbers',
    initialState: {
        registrationNo: "",
        odometerIn: "",
        serviceType: "",
        avgKmPerDay: "",
        vin: "",
        engineNo: ""
    },
    reducers: {
        addVehicleNumbers: (state, action) => {
            const {
                vehicleRegistrationNumber,
                regNoValue,
                serviceTypeValue,
                avgKlmValue,
                vinValue,
                engNo
            } = action.payload;

            state.registrationNo = vehicleRegistrationNumber;
            state.odometerIn = regNoValue;
            state.serviceType = serviceTypeValue;
            state.avgKmPerDay = avgKlmValue;
            state.vin = vinValue;
            state.engineNo = engNo;
        },
        removeVehicleNumbers: (state, action) => {
            state.registrationNo = "";
            state.odometerIn = "";
            state.serviceType = "";
            state.avgKmPerDay = "";
            state.vin = "";
            state.engineNo = "";
        }
    }
})

export const { addVehicleNumbers, removeVehicleNumbers } = VehicleNumberSlice.actions;
export default VehicleNumberSlice.reducer;