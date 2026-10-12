const checkIfUserHasAccess = (accessStringToCheck) => {
    const userLoginDetailsArray = JSON.parse(localStorage.getItem("currentUser"))
    // console.log("userLoginDetailsArray itemToCheck", userLoginDetailsArray, itemToCheck)
    const userAccessString = userLoginDetailsArray[0].useraccess

    // Works in older environments
    if (userAccessString.indexOf(accessStringToCheck) !== -1) {
        console.log("String is present, ie hide string is true so return false so it will be hidden in ui");
        return false
    } else {
        return true
    }
}

export default checkIfUserHasAccess