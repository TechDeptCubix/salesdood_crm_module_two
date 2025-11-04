export const fetchUserData = async (userId) => {
    const response = await fetch(`https://cubixweberp.com:301/api/clientmanager/${userId}`);
    if (!response.ok) {
        throw new Error('Failed to fetch user data');
    }
    return response.json();
};

export const createCompany = async (userId) => {
    const response = await fetch(`https://cubixweberp.com:301/api/clientmanager/${userId}`);
    if (!response.ok) {
        throw new Error('Failed to fetch user data');
    }
    return response.json();
};