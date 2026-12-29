import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {DonutChart} from '../../components/common/DonutChart.tsx'

export function AccountRoles(){
    const totals = useSelector((state:RootState)=>state.course.totals);

    if(!totals){
        return null
    }
    return(
        <Panel id="account-roles" title="Accounts by Role">
            <DonutChart caption="accounts" segments={[{label:'Students' , value:totals.students , tone:'primary'} , {label:'Teachers' , value:totals.teachers , tone:'secondary'} , {label:'Admins' , value:totals.users - totals.students - totals.teachers , tone:'accent'}]}></DonutChart>
        </Panel>
    )
}
