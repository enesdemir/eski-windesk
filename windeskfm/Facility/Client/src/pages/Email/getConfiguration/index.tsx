import EMPTY_EMAIL_MESSAGE from './sample/empty-email-message';


export default function getConfiguration(template: string) {
   if(!template) return EMPTY_EMAIL_MESSAGE
    return JSON.parse(template) ==null ? EMPTY_EMAIL_MESSAGE: JSON.parse(template);
}
