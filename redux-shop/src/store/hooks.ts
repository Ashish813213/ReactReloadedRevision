import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from './index'

// Typed versions of the hooks. Use these everywhere instead of the raw ones.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
