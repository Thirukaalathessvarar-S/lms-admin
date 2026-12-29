import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {downloadStudentCertificate} from '../../store/asyncThunk/studentRecordThunk.ts'
import {formatDate} from '../../utils/format.ts'
import {Button} from '../../components/common/Button.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {RecordList} from './RecordList.tsx'
import type {Certificate , StudentPartProps , StudentRecordRow} from '../../interfaces/types.ts'

const columns = [{label:'Course' , width:'w-[40%]'} , {label:'Code' , width:'w-[20%]'} , {label:'Issued' , width:'w-[14%]'} , {label:'Status' , width:'w-[12%]'} , {label:'File' , width:'w-[14%]'}];

export function StudentCertificates({studentId} : StudentPartProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const downloadingId = useSelector((state:RootState)=>state.studentRecord.downloadingId);

    async function handleDownload(certificate:Certificate){
        try{
            await dispatch(downloadStudentCertificate({studentId , id:certificate.id , code:certificate.certificateCode , token})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not download the certificate');
        }
    }

    function renderRow(record:StudentRecordRow){
        const row = record as Certificate;
        return(
            <div key={row.id} className="data-row">
                <div className="data-cell data-cell-wide w-[40%]"><p className="card-title">{row.courseTitle}</p><p className="small-text">{row.studentName}</p></div>
                <div className="data-cell w-[20%]"><p className="label">{row.certificateCode}</p></div>
                <div className="data-cell w-[14%]"><p className="small-text">{formatDate(row.issuedAt)}</p></div>
                <div className="data-cell w-[12%]"><StatusBadge status={row.revokedAt ? 'revoked' : 'valid'} isDot></StatusBadge></div>
                <div className="data-cell w-[14%]">{!row.revokedAt && <Button label="Download" icon="fa-solid fa-download" variant="btn-quiet btn-small" isLoading={downloadingId===row.id} onClick={()=>handleDownload(row)}></Button>}</div>
            </div>
        )
    }

    return(
        <section id="student-certificates">
            <SectionHead title="Certificates"></SectionHead>
            <RecordList studentId={studentId} part="certificates" columns={columns} icon="fa-solid fa-award" emptyTitle="No Certificate Yet">{renderRow}</RecordList>
        </section>
    )
}
