// Property data management utility
export const PropertyDataManager = {
    // Get all property data from localStorage
    getPropertyData: () => {
        if (typeof window === 'undefined') return {};
        const data = localStorage.getItem('propertyFormData');
        return data ? JSON.parse(data) : {};
    },

    // Save property data to localStorage
    savePropertyData: (data) => {
        if (typeof window === 'undefined') return;
        const existingData = PropertyDataManager.getPropertyData();
        const newData = { ...existingData, ...data };
        localStorage.setItem('propertyFormData', JSON.stringify(newData));
        return newData;
    },

    // Clear all property data
    clearPropertyData: () => {
        if (typeof window === 'undefined') return;
        localStorage.removeItem('propertyFormData');
    },

    // Get specific step data
    getStepData: (stepName) => {
        const allData = PropertyDataManager.getPropertyData();
        return allData[stepName] || {};
    },

    // Save specific step data
    saveStepData: (stepName, data) => {
        const allData = PropertyDataManager.getPropertyData();
        allData[stepName] = { ...allData[stepName], ...data };
        return PropertyDataManager.savePropertyData(allData);
    }
};