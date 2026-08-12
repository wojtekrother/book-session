import { useAddEventView } from "../../../services/api/EventApiQuery";

type ViewedEvent = { eventId: string, date: Date }

const useAddEventViewRecord = (eventId: string) => {

    const addEventView = useAddEventView()


    //chceck if user viewed event
    const viewedEvents: ViewedEvent[] = getViewedEvents();
    console.log("viewedEvents", viewedEvents)
    const viewedEventsToday = removeOldViewedEvents(viewedEvents);
    console.log("viewedEventsToday", viewedEventsToday)
    console.log("isViewEventExist(eventId, viewedEventsToday)", isViewEventExist(eventId, viewedEventsToday))
    if (!isViewEventExist(eventId, viewedEventsToday)) {
        const viewedEventsTodayWithCurrent = [...viewedEventsToday, { eventId, date: new Date() }]
        console.log("viewedEventsTodayWithCurrent", viewedEventsTodayWithCurrent)
        localStorage.setItem("viewedEvents", JSON.stringify(viewedEventsTodayWithCurrent));
        addEventView.mutateAsync(eventId);
    }
}

function getViewedEvents(): ViewedEvent[] {
    return JSON.parse(localStorage.getItem("viewedEvents") ?? "[]").map(
        (ve: { eventId: string; date: string }) => ({
            ...ve,
            date: new Date(ve.date),
        })
    );
}

function removeOldViewedEvents(viewedEventsAll: ViewedEvent[]) {
    const todayDate = new Date().setHours(0, 0, 0, 0);
    return viewedEventsAll.filter(ve => ve.date.getTime() > todayDate);
}

function isViewEventExist(eventId: string, viewedEventsToday: ViewedEvent[]): boolean {
    return viewedEventsToday.find(ev => ev.eventId === eventId) !== undefined;
}


export default useAddEventViewRecord;