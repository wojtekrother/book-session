
import { StringUtils } from "../../shared/utils/string";
import { PaginatedListResponse, paginatedSafeQuery, safeArrayQuery, safeQuery } from "./HttpClientApi";
import { EventCreateDTO, EventDTO, EventUpdateDTO, eventSchema } from "../../features/event/schema/event.schema";
import { delay } from "../../shared/utils/dalay";
import { EventSearchForm } from "../../features/event/schema/eventSearch.schema";
import { supabase } from "./supabase";
import { eventViewSchema, EventViewSchemaDTO } from "../../features/event/schema/eventView.schema";
import { getCurrentUserId } from "./UserApi";
import resizeImage from "../../shared/utils/resizeImage";

async function createEvent(event: EventCreateDTO): Promise<EventDTO> {
    await delay(3000);

    let query = supabase.from("events").insert({
        title: event.title,
        description: event.description,
        duration: event.duration,
        summary: event.summary,
        category: event.category,
        date: event.date,
        owner_user_id: null
    }).select().single();


    const createdEvent: EventDTO = await safeQuery(query, eventSchema)
    if (createdEvent.id !== undefined && event.image) {
        await saveEventImage(createdEvent.id, event.image)
    }


    return createdEvent;
}

const createThumbnail = async (file: File): Promise<Blob> => {
    return resizeImage(file, 300, 200);
};

async function saveEventImage(eventId: string, file: File): Promise<void> {
    const { error: error_original } = await supabase.storage
        .from("events_images")
        .upload(`${eventId}/original`, file, {
            upsert: true,
            contentType: file.type
        });

    if (error_original) {
        throw error_original;
    }

    const { error: error_tumnail } = await supabase.storage
        .from("events_images")
        .upload(`${eventId}/thumb`, await createThumbnail(file), {
            upsert: true,
        });
    if (error_tumnail) {
        throw error_tumnail
    }
}

function getEventImageOriginal(eventId: string): string {
    return supabase.storage.from("events_images").getPublicUrl(`${eventId}/original`).data.publicUrl;
}

function getEventImageTumbnail(eventId: string): string {
    return supabase.storage.from("events_images").getPublicUrl(`${eventId}/thumb`).data.publicUrl;
}

async function removeEvent(eventId: string): Promise<EventDTO> {
    await delay(3000);
    let query = supabase.from("events").update({
        deleted_at: new Date().toISOString()
    })
        .eq("id", eventId)
        .select()
        .single();

    const removedEvent: EventDTO = await safeQuery(query, eventSchema)
    return removedEvent;
}

async function updateEvent(event: EventUpdateDTO): Promise<EventDTO> {
    let query = supabase.from("events").update({
        title: event.title,
        description: event.description,
        duration: event.duration,
        summary: event.summary,
        category: event.category,
        date: event.date,
        owner_user_id: event.owner_user_id
    })
        .eq("id", event.id)
        .select()
        .single();

    const updatedEvent: EventDTO = await safeQuery(query, eventSchema)
    if (updatedEvent.id !== undefined && event.image) {
        await saveEventImage(updatedEvent.id, event.image)
    }
    return updatedEvent;
}

async function getEvent(id: string): Promise<EventDTO> {
    let query = supabase.from("events_extended").select("*")
        .eq("id", id)
        .single();

    const event: EventDTO = await safeQuery(query, eventSchema)
    return event;
}



export type GetEventProps = {
    pageParam?: number,
    eventSearchForm: EventSearchForm,
    signal?: AbortSignal
}

async function getEvents({ eventSearchForm, signal: abortSignal }: GetEventProps): Promise<EventDTO[]> {
    await delay(2000)

    let query = supabase.from("events").select("*");

    if (!StringUtils.isBlank(eventSearchForm.title)) {
        query = query.ilike("title", `%${eventSearchForm.title}%`);
    }

    if (!StringUtils.isBlank(eventSearchForm.description)) {
        query = query.ilike("description", `%${eventSearchForm.description}%`);
    }

    query = query.is("deleted_at", null);
    query = query.order("date", { ascending: eventSearchForm.dateOrder === "asc" });
    if (abortSignal) {
        query = query.abortSignal(abortSignal);
    }

    return await safeArrayQuery<EventDTO>(
        query,
        eventSchema)
}

async function getPaginatedEvents({ pageParam, eventSearchForm, signal: abortSignal }: GetEventProps): Promise<PaginatedListResponse<EventDTO>> {
    const pageSize = 10;

    const from = pageParam ? (pageParam - 1) * pageSize : 0;
    const to = from + pageSize - 1;

    let query = supabase.from("events_extended").select("*", { count: "exact" });
    if (!StringUtils.isBlank(eventSearchForm.title)) {
        query = query.ilike("title", `%${eventSearchForm.title}%`);
    }
    if (!StringUtils.isBlank(eventSearchForm.description)) {
        query = query.ilike("description", `%${eventSearchForm.description}%`);
    }
    if (eventSearchForm.categories.length > 0) {
        query = query.in("category", eventSearchForm.categories);
    }
    query = query.is("deleted_at", null);
    query = query.order("date", { ascending: eventSearchForm.dateOrder === "asc" });
    query = query.order("id", { ascending: eventSearchForm.dateOrder === "asc" })
    query = query.range(from, to);

    if (abortSignal) {
        query = query.abortSignal(abortSignal);
    }

    const result = await paginatedSafeQuery<EventDTO>(
        query,
        eventSchema)
    return result
}

export type AddViewProps = {
    eventId: string
}

async function createEventView({ eventId }: AddViewProps): Promise<EventViewSchemaDTO | null> {
    const userId = getCurrentUserId();
    if (userId != null && await isEventViewedToday({ eventId, userId }) != null) {
        //view is already added
        return null;
    }
    let query = supabase.from("event_views").insert({
        event_id: eventId,
        profile_id: userId
    }).select().single();

    return await safeQuery(query, eventViewSchema);
}

type IsEventViewedToday = {
    eventId: string,
    userId: string,
}

async function isEventViewedToday({ eventId, userId }: IsEventViewedToday) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    let query = supabase.from("event_views").select()
        .eq("event_id", eventId)
        .eq("profile_id", userId)
        .gte("created_at", startOfDay.toISOString())
        .select()
        .maybeSingle();

    const eventView: EventViewSchemaDTO = await safeQuery(query, eventViewSchema)
    return eventView != null;
}




export const EventApi = {
    createEvent, removeEvent, updateEvent, getEvent, getEvents, getPaginatedEvents,
    getEventImageOriginal, getEventImageTumbnail, createEventView
}