-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('coordinator', 'caregiver', 'patient');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- Create patients table
CREATE TABLE public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  date_of_birth DATE,
  address TEXT,
  phone TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  medical_conditions TEXT[],
  medications TEXT[],
  allergies TEXT[],
  care_plan TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create visits table
CREATE TABLE public.visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  caregiver_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  actual_start TIMESTAMPTZ,
  actual_end TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'scheduled',
  visit_type TEXT NOT NULL,
  notes TEXT,
  location_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create vitals table
CREATE TABLE public.vitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  blood_pressure_systolic INTEGER,
  blood_pressure_diastolic INTEGER,
  heart_rate INTEGER,
  temperature DECIMAL(4,1),
  oxygen_saturation INTEGER,
  weight DECIMAL(5,1),
  blood_glucose INTEGER,
  respiratory_rate INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create documentation table
CREATE TABLE public.documentation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL,
  caregiver_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create observations table
CREATE TABLE public.observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  documentation_id UUID REFERENCES public.documentation(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL,
  observation TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create tasks table
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  documentation_id UUID REFERENCES public.documentation(id) ON DELETE CASCADE NOT NULL,
  task TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create photos table
CREATE TABLE public.photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  documentation_id UUID REFERENCES public.documentation(id) ON DELETE CASCADE NOT NULL,
  storage_path TEXT NOT NULL,
  category TEXT,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documentation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view all roles" ON public.user_roles FOR SELECT USING (true);
CREATE POLICY "Only coordinators can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'coordinator'));

-- RLS Policies for patients
CREATE POLICY "Coordinators can view all patients" ON public.patients FOR SELECT USING (public.has_role(auth.uid(), 'coordinator'));
CREATE POLICY "Caregivers can view assigned patients" ON public.patients FOR SELECT USING (
  public.has_role(auth.uid(), 'caregiver') AND 
  EXISTS (SELECT 1 FROM public.visits WHERE visits.patient_id = patients.id AND visits.caregiver_id = auth.uid())
);
CREATE POLICY "Patients can view own record" ON public.patients FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Coordinators can manage patients" ON public.patients FOR ALL USING (public.has_role(auth.uid(), 'coordinator'));

-- RLS Policies for visits
CREATE POLICY "Coordinators can view all visits" ON public.visits FOR SELECT USING (public.has_role(auth.uid(), 'coordinator'));
CREATE POLICY "Caregivers can view assigned visits" ON public.visits FOR SELECT USING (
  public.has_role(auth.uid(), 'caregiver') AND caregiver_id = auth.uid()
);
CREATE POLICY "Patients can view own visits" ON public.visits FOR SELECT USING (
  public.has_role(auth.uid(), 'patient') AND 
  patient_id IN (SELECT id FROM public.patients WHERE user_id = auth.uid())
);
CREATE POLICY "Coordinators can manage visits" ON public.visits FOR ALL USING (public.has_role(auth.uid(), 'coordinator'));
CREATE POLICY "Caregivers can update assigned visits" ON public.visits FOR UPDATE USING (
  public.has_role(auth.uid(), 'caregiver') AND caregiver_id = auth.uid()
);

-- RLS Policies for vitals
CREATE POLICY "Coordinators can view all vitals" ON public.vitals FOR SELECT USING (public.has_role(auth.uid(), 'coordinator'));
CREATE POLICY "Caregivers can view vitals for assigned patients" ON public.vitals FOR SELECT USING (
  public.has_role(auth.uid(), 'caregiver') AND 
  EXISTS (SELECT 1 FROM public.visits WHERE visits.patient_id = vitals.patient_id AND visits.caregiver_id = auth.uid())
);
CREATE POLICY "Patients can view own vitals" ON public.vitals FOR SELECT USING (
  public.has_role(auth.uid(), 'patient') AND 
  patient_id IN (SELECT id FROM public.patients WHERE user_id = auth.uid())
);
CREATE POLICY "Caregivers can insert vitals during visits" ON public.vitals FOR INSERT WITH CHECK (
  public.has_role(auth.uid(), 'caregiver') AND 
  visit_id IN (SELECT id FROM public.visits WHERE caregiver_id = auth.uid())
);

-- RLS Policies for documentation
CREATE POLICY "Coordinators can view all documentation" ON public.documentation FOR SELECT USING (public.has_role(auth.uid(), 'coordinator'));
CREATE POLICY "Caregivers can view own documentation" ON public.documentation FOR SELECT USING (
  public.has_role(auth.uid(), 'caregiver') AND caregiver_id = auth.uid()
);
CREATE POLICY "Caregivers can create documentation" ON public.documentation FOR INSERT WITH CHECK (
  public.has_role(auth.uid(), 'caregiver') AND caregiver_id = auth.uid()
);
CREATE POLICY "Caregivers can update own documentation" ON public.documentation FOR UPDATE USING (
  public.has_role(auth.uid(), 'caregiver') AND caregiver_id = auth.uid()
);

-- RLS Policies for observations
CREATE POLICY "Users can view observations if they can view documentation" ON public.observations FOR SELECT USING (
  documentation_id IN (SELECT id FROM public.documentation)
);
CREATE POLICY "Caregivers can manage observations" ON public.observations FOR ALL USING (
  public.has_role(auth.uid(), 'caregiver') AND
  documentation_id IN (SELECT id FROM public.documentation WHERE caregiver_id = auth.uid())
);

-- RLS Policies for tasks
CREATE POLICY "Users can view tasks if they can view documentation" ON public.tasks FOR SELECT USING (
  documentation_id IN (SELECT id FROM public.documentation)
);
CREATE POLICY "Caregivers can manage tasks" ON public.tasks FOR ALL USING (
  public.has_role(auth.uid(), 'caregiver') AND
  documentation_id IN (SELECT id FROM public.documentation WHERE caregiver_id = auth.uid())
);

-- RLS Policies for photos
CREATE POLICY "Users can view photos if they can view documentation" ON public.photos FOR SELECT USING (
  documentation_id IN (SELECT id FROM public.documentation)
);
CREATE POLICY "Caregivers can manage photos" ON public.photos FOR ALL USING (
  public.has_role(auth.uid(), 'caregiver') AND
  documentation_id IN (SELECT id FROM public.documentation WHERE caregiver_id = auth.uid())
);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE PLPGSQL
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON public.patients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_visits_updated_at BEFORE UPDATE ON public.visits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_documentation_updated_at BEFORE UPDATE ON public.documentation FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('photos', 'photos', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);

-- Storage RLS Policies for photos
CREATE POLICY "Coordinators can view all photos" ON storage.objects FOR SELECT USING (
  bucket_id = 'photos' AND public.has_role(auth.uid(), 'coordinator')
);
CREATE POLICY "Caregivers can view own photos" ON storage.objects FOR SELECT USING (
  bucket_id = 'photos' AND 
  public.has_role(auth.uid(), 'caregiver') AND
  (storage.foldername(name))[1] = auth.uid()::text
);
CREATE POLICY "Caregivers can upload photos" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'photos' AND 
  public.has_role(auth.uid(), 'caregiver') AND
  (storage.foldername(name))[1] = auth.uid()::text
);
CREATE POLICY "Caregivers can delete own photos" ON storage.objects FOR DELETE USING (
  bucket_id = 'photos' AND 
  public.has_role(auth.uid(), 'caregiver') AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Storage RLS Policies for documents
CREATE POLICY "Coordinators can view all documents" ON storage.objects FOR SELECT USING (
  bucket_id = 'documents' AND public.has_role(auth.uid(), 'coordinator')
);
CREATE POLICY "Caregivers can view documents" ON storage.objects FOR SELECT USING (
  bucket_id = 'documents' AND public.has_role(auth.uid(), 'caregiver')
);
CREATE POLICY "Coordinators can upload documents" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'documents' AND public.has_role(auth.uid(), 'coordinator')
);
CREATE POLICY "Coordinators can delete documents" ON storage.objects FOR DELETE USING (
  bucket_id = 'documents' AND public.has_role(auth.uid(), 'coordinator')
);