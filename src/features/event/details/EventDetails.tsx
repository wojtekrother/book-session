import { useParams } from 'react-router-dom';
import { useGetEvent, useRemoveEvent } from '../../../services/api/EventApiQuery.ts';
import { Oval } from 'react-loader-spinner';
import { EventApi } from '../../../services/api/EventApi.ts';
import Button from '../../../shared/components/ui/Button.tsx';
import { useGetLoggedInUser } from '../../../services/api/UserApiQuery.ts';
import LikeButton from '../../../shared/components/ui/LikeButton.tsx';
import trash from "../../../assets/trash.svg";
import { toast } from 'react-toastify';
import Modal, { ModalHandler } from '../../../shared/modal/Modal.tsx';
import { useRef } from 'react';
import UpdateEventForm_RHF from '../forms/UpdateEventForm.tsx';
import useAddEventViewRecord from '../hooks/useAddEventViewRecord.ts';
import { EyeDashedIcon, Heart } from 'lucide-react';

export default function EventDetailsPage() {
  const params = useParams<{ id: string }>();
  const { data: loadedEvent, isPending } = useGetEvent(params.id!);
  useAddEventViewRecord(params.id!)
  const loggedInUser = useGetLoggedInUser();
  const removeEvent = useRemoveEvent();

  const modal = useRef<ModalHandler>(null);

  const isAdmin = loggedInUser.data != null && loggedInUser.data?.role == "admin";
  const isOwner = loggedInUser.data != null && loggedInUser.data?.id == loadedEvent?.owner_user_id;

  let content: JSX.Element | null = null;

  if (isPending) {
    content =
      <div className='mx-auto' role="status" aria-label="Loading">
        <Oval
          wrapperClass='mx-auto mt-20 mb-20'
          height={80}
          width={80}
          color="#4fa94d"
          visible={true}
          ariaLabel="Loading"
          secondaryColor="#4fa94d"
          strokeWidth={2}
          strokeWidthSecondary={2}
        />
      </div>
  } else if (!loadedEvent) {
    content = <p className='mx-auto mt-20 mb-20'>
      <Button href="/events">No event found! Go to events.</Button>
    </p>
  }

  const image = loadedEvent?.id ? EventApi.getEventImageOriginal(loadedEvent.id) : "";
  const eventAssigned: boolean = loggedInUser.data ? loggedInUser.data.eventsIds.includes(loadedEvent?.id!) : false

  async function handleRemoveEvent(eventId: string): Promise<void> {
    const result = confirm("Are you sure to remove this Event?");
    if (result) {
      removeEvent.mutate(eventId, {
        onError: () => {
          toast.error("Error during removing event")
        },
        onSuccess: () => {
          toast.success("Successfuly removed event")
        }
      })
    }
  }


  return (
    <main className=' h-max min-h-96'>
      {loadedEvent &&
        <>
          <Modal ref={modal} >
            <UpdateEventForm_RHF eventToEdit={loadedEvent!}
              closeModal={() => modal.current?.close()}
              openModal={() => modal.current?.open()} />
          </Modal>
          <header className='mb-4 '>
            <h1 className='text-2xl text-center '>{loadedEvent.title}</h1>
          </header>
        </>
      }
      <article className='bg-gray-50 p-4 box-content flex flex-col w-auto'>
        {content && content}
        {loadedEvent &&
          <>
            <header className=''>
              <img className=' border border-black/10 max-w-xl max-h-xl mx-auto'
                src={image}
                alt="Event image"
              />

            </header>
            <div className='mt-4 font-bold'>
              <p>Starts on:&nbsp;
                <time dateTime={new Date(loadedEvent.date).toISOString()}>
                  {new Date(loadedEvent.date).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </time>
              </p>
              <div className="flex items-center gap-1">
                <Heart className="w-3 h-3 fill-red-400 text-red-400" />
                <span className="text-xs">{loadedEvent.likes_count}</span>
              </div>
              <div className="flex items-center gap-1">
                <EyeDashedIcon className="w-3 h-3 fill-blue-400 text-blue-400" />
                <span className="text-xs">{loadedEvent.views_count}</span>
              </div>

            </div>
            <p id="content" className='mt-4'>{loadedEvent.description}</p>
            <div className="actions">
              <Button href={`/events`} >Go back to events</Button>
              {(isAdmin || isOwner) &&
                <Button textonly={false} onClick={() => modal.current?.open()} >Edit</Button>
              }

              <LikeButton eventId={loadedEvent.id!} like={!eventAssigned} disabled={!loggedInUser.data} />
              {!loadedEvent.deleted_at && (isAdmin || isOwner) &&
                <Button
                  className="px-1 py-1 bg-transparent"
                  onClick={() => handleRemoveEvent(loadedEvent.id!)}
                  disabled={removeEvent.isPending}
                  aria-label='Remove event'>
                  <img src={trash} className="w-5" />
                </Button>
              }
            </div>

          </>
        }
      </article>
    </main>
  );

}
