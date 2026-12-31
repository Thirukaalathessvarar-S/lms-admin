import {useEffect , useRef , useState} from 'react'
import {FailNote} from './FailNote.tsx'
import {VideoControls} from './VideoControls.tsx'
import type {VideoPlayerProps} from '../../interfaces/types.ts'

const SEND_EVERY = 15;
const SPEEDS = [1 , 1.25 , 1.5 , 2];

// each stretch of real playback goes out as from and to , a seek ends the stretch so skipped parts never count
export function VideoPlayer({url , title , startSeconds , poster , onStretch , onLength , onBroken} : VideoPlayerProps){
    const boxRef = useRef<HTMLDivElement | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const startRef = useRef<number>(-1);
    const lastRef = useRef<number>(0);
    const [isPlaying , setPlaying] = useState<boolean>(false);
    const [isMuted , setMuted] = useState<boolean>(false);
    const [time , setTime] = useState<number>(0);
    const [duration , setDuration] = useState<number>(0);
    const [speed , setSpeed] = useState<number>(1);
    const [isBroken , setBroken] = useState<boolean>(false);
    const [isReady , setReady] = useState<boolean>(false);

    function sendStretch(){
        const fromSeconds = Math.floor(startRef.current);
        const toSeconds = Math.floor(lastRef.current);
        if(startRef.current >= 0 && toSeconds > fromSeconds){
            startRef.current = toSeconds;
            onStretch?.(fromSeconds , toSeconds);
        }
    }

    // leaving the lesson or the page sends what was played so far
    useEffect(()=>{
        function handleHide(){
            if(document.visibilityState==='hidden'){
                sendStretch();
            }
        }
        document.addEventListener('visibilitychange' , handleHide);
        return ()=>{
            document.removeEventListener('visibilitychange' , handleHide);
            sendStretch();
        };
    },[])

    function handleTime(now:number){
        const isSeek = Math.abs(now - lastRef.current) > 2;
        if(isSeek && startRef.current >= 0){
            sendStretch();
            startRef.current = now;
        }
        lastRef.current = now;
        setTime(now);
        if(startRef.current >= 0 && now - startRef.current >= SEND_EVERY){
            sendStretch();
        }
    }

    function handleStop(){
        setPlaying(false);
        sendStretch();
        startRef.current = -1;
    }

    // the end is the full length , the last time update can be a moment early
    function handleEnd(){
        lastRef.current = Math.round(duration);
        handleStop();
    }

    function handleLoaded(length:number){
        setDuration(length);
        setReady(true);
        onLength?.(length);
        if(videoRef.current && startSeconds > 0 && startSeconds < length - 2){
            videoRef.current.currentTime = startSeconds;
        }
    }

    function handleToggle(){
        if(videoRef.current?.paused){
            videoRef.current.play().catch(()=>setPlaying(false));
            return;
        }
        videoRef.current?.pause();
    }

    function handleSeek(seconds:number){
        if(videoRef.current){
            videoRef.current.currentTime = Math.max(0 , Math.min(duration , seconds));
        }
    }

    function handleSpeed(){
        const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
        if(videoRef.current){
            videoRef.current.playbackRate = next;
        }
        setSpeed(next);
    }

    function handleFull(){
        if(document.fullscreenElement){
            document.exitFullscreen();
            return;
        }
        boxRef.current?.requestFullscreen();
    }

    // only the video loads again , the page stays as it is
    function handleAgain(){
        setReady(false);
        setBroken(false);
    }

    if(isBroken){
        return(
            <div className="flex flex-col gap-[4px]">
                <div className="video-wait"><i className="fa-solid fa-film cover-icon"></i><p className="card-title on-dark-title">No video to show</p></div>
                <FailNote message="The video did not load. Check your connection." onRetry={handleAgain}></FailNote>
                <div><a href={url} target="_blank" rel="noreferrer" className="tap-link"><i className="fa-solid fa-arrow-up-right-from-square"></i>Open the video in a new tab</a></div>
            </div>
        )
    }
    return(
        <div ref={boxRef} className="video-box on-dark">
            <video ref={videoRef} src={url} poster={poster || undefined} title={title} preload="metadata" playsInline={true} muted={isMuted} onClick={handleToggle} onError={()=>{setBroken(true);onBroken?.()}} onLoadedMetadata={(event)=>handleLoaded(event.currentTarget.duration)} onPlay={(event)=>{startRef.current = event.currentTarget.currentTime;lastRef.current = event.currentTarget.currentTime;setPlaying(true)}} onTimeUpdate={(event)=>handleTime(event.currentTarget.currentTime)} onPause={(event)=>{lastRef.current = event.currentTarget.currentTime;handleStop()}} onEnded={handleEnd}></video>
            {!isReady && <div className="video-wait video-cover"><i className="fa-solid fa-film cover-icon"></i><p className="card-title on-dark-title">Loading video</p></div>}
            <div className={isReady ? '' : 'invisible'}><VideoControls isPlaying={isPlaying} isMuted={isMuted} time={time} duration={duration} speed={speed} onToggle={handleToggle} onSeek={handleSeek} onMute={()=>setMuted(!isMuted)} onSpeed={handleSpeed} onFull={handleFull}></VideoControls></div>
        </div>
    )
}
