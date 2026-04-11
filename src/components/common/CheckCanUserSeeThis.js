const canUserSeeThis = (accessStringToCheck) => {

    // console.log("accessStringToCheck ", accessStringToCheck)
    
    const userLoginDetailsArray = JSON.parse(localStorage.getItem("currentUser"))
    // console.log("userLoginDetailsArray itemToCheck", userLoginDetailsArray, itemToCheck)
    const userAccessString = userLoginDetailsArray[0].useraccess

    // Works in older environments
    if (userAccessString.indexOf(accessStringToCheck) !== -1) {
        // console.log("AC is present");
        return true
    } else {
        return false
    }
}

export default canUserSeeThis