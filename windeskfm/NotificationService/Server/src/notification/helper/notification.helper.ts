// example
// text: {{task.id}} created
// data: { task: { id: 1 } }
// formattedText: 1 created

export const formatText = (text: string, data: any) => {
    return text.replace(/{{(.*?)}}/g, (_, key) => {
        const keys = key.split('.');
        let value = data;
        for (const k of keys) {
            value = value[k];
        }
        return value;
    });
};