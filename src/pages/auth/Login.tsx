import {useEffect , useState} from 'react'
import * as yup from 'yup'
import {Link , Navigate , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {clearAuthMessage} from '../../store/slice/auth/authFormSlice.ts'
import {loginUser} from '../../store/asyncThunk/authThunk.ts'
import {loginSchema} from '../../validation/authSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {publicLink , safeNext} from '../../utils/links.ts'
import {STUDENT_ACCOUNT} from '../../constants/brand.ts'
import usePageTitle from '../../hooks/UsePageTitle.ts'
import {AuthPanel} from '../../components/common/AuthPanel.tsx'
import {Input} from '../../components/common/Input.tsx'
import {PasswordInput} from '../../components/common/PasswordInput.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ErrorText} from '../../components/common/ErrorText.tsx'
import signinPhoto from '../../assets/images/auth-side-signin.jpg'
import type {LoginErrors , LoginField , LoginValues} from '../../interfaces/types.ts'

export function Login(){
    usePageTitle('Log in');
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken);
    const {loading , error} = useSelector((state:RootState)=>state.authForm);
    const [errors , setErrors] = useState<LoginErrors>({});
    const next = searchParams.get('next');

    useEffect(()=>{
        dispatch(clearAuthMessage());
    },[])

    function clearError(field:LoginField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: LoginValues = await loginSchema.validate(data , {abortEarly:false});
            setErrors({});
            dispatch(loginUser(values));
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            throw err;
        }
    }

    // also runs right after the login , so they land where they came from
    if(token){
        return <Navigate to={safeNext(next)} replace={true}></Navigate>
    }

    return(
        <AuthPanel title="Welcome back" text="Your courses and your students are waiting." image={signinPhoto} alt="A student working at a desk">
            <div>
                <h1>Log In</h1>
                <p className="mt-[8px]">For teachers and admins. A super admin makes the accounts.</p>
            </div>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[20px]">
                <Input label="Email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" isRequired={true} error={errors.email} onChange={()=>clearError('email')}></Input>
                <PasswordInput label="Password" name="password" autoComplete="current-password" placeholder="Your password" isRequired={true} error={errors.password} onChange={()=>clearError('password')}></PasswordInput>
                {error===STUDENT_ACCOUNT ?
                    <div className="fact-panel">
                        <p className="label">{STUDENT_ACCOUNT}. Lessons and exams are on the student site.</p>
                        <div><LinkButton to={publicLink('/login')} label="Open the student site" icon="fa-solid fa-arrow-up-right-from-square" variant="btn-secondary" isOutside={true}></LinkButton></div>
                    </div>
                    : <ErrorText message={error}></ErrorText>
                }
                <div className="flex flex-wrap justify-between items-center gap-[16px]">
                    <Link to="/forgot-password" className="link">Forgot your password?</Link>
                    <Button label="Log in" type="submit" isLoading={loading}></Button>
                </div>
            </form>
        </AuthPanel>
    )
}
