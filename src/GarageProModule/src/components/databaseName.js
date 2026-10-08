const companyCodeFromLocal = localStorage.getItem('companyCode')
export const companyCode = companyCodeFromLocal

// export const companyCode = 'ORGIN8TEST'

// export const companyCode = 'CUBIGARAGE'

// export const companyCode = 'ORGIN8'




let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
? JSON.parse(localStorage.getItem("apiPaths"))
: "-";
// dynamic baseURL from local

export const BASE_URL = apiPaths_from_local_storage[0].API_CONFIG

// export const BASE_URL = 'https://cubixweberp.com:319'

// export const BASE_URL = 'https://cubixweberp.com:213'

export const INVENTORY_BASE_URL = 'https://cubixweberp.com:319'

export const BASE_URL_BAL_REP = 'https://cubixweberp.com:213'