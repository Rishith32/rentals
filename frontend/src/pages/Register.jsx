import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { UserPlus, User, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import Input from '../components/Input';
import Button from '../components/Button';

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState('TENANT'); 

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
    validationSchema: Yup.object({
      name: Yup.string().required('Name is required').min(2, 'Name must be at least 2 characters').max(120, 'Name must be at most 120 characters'),
      email: Yup.string().email('Invalid email address').required('Email is required').max(200, 'Email must be at most 200 characters'),
      phone: Yup.string().max(30, 'Phone must be at most 30 characters'),
      password: Yup.string()
        .required('Password is required')
        .min(8, 'Password must be at least 8 characters')
        .max(100, 'Password must be at most 100 characters'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Confirm your password'),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const userData = {
          name: values.name,
          email: values.email,
          phone: values.phone,
          password: values.password,
          role: role
        };
        const response = await authService.register(userData);
        login(response.user, response.accessToken);
        toast.success('Registration successful!');
        
        if (response.user.role === 'OWNER') {
          navigate('/dashboard');
        } else {
          navigate('/');
        }
      } catch (error) {
        let errorMsg = 'Failed to register. Please try again.';
        if (error.response?.data) {
          if (error.response.data.message && typeof error.response.data.message === 'string' && error.response.data.message.length < 100) {
              errorMsg = error.response.data.message;
          } else if (Array.isArray(error.response.data.errors)) {
              errorMsg = error.response.data.errors.map(e => e.defaultMessage || e.field + ' error').join(', ');
          }
        }
        toast.error(errorMsg);
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="bg-indigo-600 p-3 rounded-xl shadow-lg">
            <UserPlus className="h-8 w-8 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 tracking-tight">
          Create an account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
            Log in here
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-gray-100">
          
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3 text-center">I am looking to...</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                className={`py-3 px-4 flex flex-col items-center justify-center rounded-xl border-2 transition-all ${
                  role === 'TENANT' 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' 
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50 text-gray-600'
                }`}
                onClick={() => setRole('TENANT')}
              >
                <Key className={`h-6 w-6 mb-2 ${role === 'TENANT' ? 'text-indigo-600' : 'text-gray-400'}`} />
                <span className="font-medium whitespace-nowrap">Rent a Home</span>
              </button>
              <button
                type="button"
                className={`py-3 px-4 flex flex-col items-center justify-center rounded-xl border-2 transition-all ${
                  role === 'OWNER' 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' 
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50 text-gray-600'
                }`}
                onClick={() => setRole('OWNER')}
              >
                <User className={`h-6 w-6 mb-2 ${role === 'OWNER' ? 'text-indigo-600' : 'text-gray-400'}`} />
                <span className="font-medium whitespace-nowrap">List Property</span>
              </button>
            </div>
          </div>

          <form className="space-y-5" onSubmit={formik.handleSubmit}>
            <Input
              label="Full Name"
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              {...formik.getFieldProps('name')}
              error={formik.errors.name}
              touched={formik.touched.name}
            />

            <Input
              label="Email address"
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...formik.getFieldProps('email')}
              error={formik.errors.email}
              touched={formik.touched.email}
            />

            <Input
              label="Phone Number"
              id="phone"
              name="phone"
              type="tel"
              placeholder="+1 555-000-0000"
              {...formik.getFieldProps('phone')}
              error={formik.errors.phone}
              touched={formik.touched.phone}
            />

            <Input
              label="Password"
              id="password"
              name="password"
              type="password"
              placeholder="Create a password"
              {...formik.getFieldProps('password')}
              error={formik.errors.password}
              touched={formik.touched.password}
            />

            <Input
              label="Confirm Password"
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              {...formik.getFieldProps('confirmPassword')}
              error={formik.errors.confirmPassword}
              touched={formik.touched.confirmPassword}
            />

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full justify-center py-2.5 text-base"
                isLoading={isLoading}
              >
                Create Account
              </Button>
            </div>
            <p className="text-xs text-center text-gray-500 mt-4">
              By creating an account, you agree to our Terms of Service and Privacy Policy.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
