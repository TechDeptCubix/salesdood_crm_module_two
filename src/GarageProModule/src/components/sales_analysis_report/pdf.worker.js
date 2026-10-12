/* eslint-env worker */
/* eslint-disable no-restricted-globals */
import { pdf } from "@react-pdf/renderer";

self.onmessage = async (e) => {
    const { componentFactoryString, props } = e.data;

    try {
        // Recreate factory function from string
        const factoryFn = eval(componentFactoryString);

        // Build PDF element
        const Component = factoryFn();
        const element = Component(props);

        // Create PDF
        const instance = pdf(element);
        const blob = await instance.toBlob();

        postMessage({ success: true, blob });
    } catch (error) {
        postMessage({ success: false, error: error.message });
    }
};
