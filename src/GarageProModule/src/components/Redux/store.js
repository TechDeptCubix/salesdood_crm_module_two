import { configureStore, combineReducers } from '@reduxjs/toolkit'
import { persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import vehicleNumbers from './vehicleNumbers';
import vehicleDetails from './vehicleDetails';
import addComplaints from './addComplaints';
import customerDetails from './customerDetails';
import addAccessories from './accessories';
import editedImage from './editedImage';
import services from './services';
import addCollPart from './collisonParts';
import sidesPrice from './sidesPrice';



const persistConfig = {
    key: 'root',
    version: 1,
    storage,
    blacklist: []
}

const reducer = combineReducers({
    vehicleNumbers: vehicleNumbers,
    vehicleDetails: vehicleDetails,
    addComplaints: addComplaints,
    customerDetails: customerDetails,
    addAccessories: addAccessories,
    editedImage: editedImage,
    services: services,
    addCollPart: addCollPart,
    sidesPrice:sidesPrice,
})

const persistedReducer = persistReducer(persistConfig, reducer)

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          serializableCheck: {
            ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
            ignoredPaths: ['register', 'rehydrate'],
          },
        }),
})

// export default () => {
//     let store = createStore(persistedReducer)
//     let persistor = persistStore(store)
//     return { store, persistor }
// }


// export const persistor = persistStore(store)