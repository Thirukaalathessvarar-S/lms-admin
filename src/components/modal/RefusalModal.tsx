import {Link} from 'react-router'
import {Modal} from './Modal.tsx'
import type {RefusalModalProps} from '../../interfaces/types.ts'

// a refusal that is too long to read in a toast
export function RefusalModal({text , onClose} : RefusalModalProps){
    return(
        <Modal title="Not Possible Yet" onClose={onClose}>
            <p className="wrap-anywhere">{text}</p>
            <Link to="/courses" className="link">Open courses</Link>
        </Modal>
    )
}
