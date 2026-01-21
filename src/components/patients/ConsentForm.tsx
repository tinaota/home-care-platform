import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, CheckCircle2, AlertCircle } from 'lucide-react';

interface ConsentFormProps {
    patientId?: string;
    onConsent: (consents: ConsentData) => void;
    onCancel?: () => void;
}

export interface ConsentData {
    treatmentConsent: boolean;
    privacyPracticesAcknowledgment: boolean;
    dataSharing: boolean;
    electronicCommunication: boolean;
    consentDate: string;
    patientSignature?: string;
}

/**
 * HIPAA Consent Form Component
 * §164.508 - Uses and Disclosures for Which an Authorization is Required
 * §164.520 - Notice of Privacy Practices
 */
export function ConsentForm({ patientId, onConsent, onCancel }: ConsentFormProps) {
    const [consents, setConsents] = useState<ConsentData>({
        treatmentConsent: false,
        privacyPracticesAcknowledgment: false,
        dataSharing: false,
        electronicCommunication: false,
        consentDate: new Date().toISOString(),
    });

    const [signature, setSignature] = useState('');
    const [error, setError] = useState('');

    const allRequiredConsentsGiven =
        consents.treatmentConsent &&
        consents.privacyPracticesAcknowledgment;

    const handleSubmit = () => {
        if (!allRequiredConsentsGiven) {
            setError('Please provide all required consents');
            return;
        }

        if (!signature.trim()) {
            setError('Please provide your signature');
            return;
        }

        onConsent({
            ...consents,
            patientSignature: signature,
            consentDate: new Date().toISOString(),
        });
    };

    return (
        <Card className=\"w-full max-w-3xl\">
            < CardHeader >
            <div className=\"flex items-center gap-2\">
                < FileText className =\"h-6 w-6 text-primary\" />
                    < CardTitle > Patient Consent Forms</CardTitle >
        </div >
        <CardDescription>
            Please review and provide consent for the following items
        </CardDescription>
      </CardHeader >

        <CardContent>
            <ScrollArea className=\"h-[500px] pr-4\">
            <div className=\"space-y-6\">
            {error && (
                <Alert variant=\"destructive\">
            <AlertCircle className=\"h-4 w-4\" />
            <AlertDescription>{error}</AlertDescription>
        </Alert>
            )
}

{/* Treatment Consent */ }
<div className=\"space-y-3\">
    < div className =\"flex items-start space-x-3\">
        < Checkbox
id =\"treatment-consent\"
checked = { consents.treatmentConsent }
onCheckedChange = {(checked) =>
setConsents({ ...consents, treatmentConsent: checked as boolean })
                  }
aria - required=\"true\"
    />
    <div className=\"flex-1\">
        < Label
htmlFor =\"treatment-consent\"
className =\"text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70\"
    >
    Consent for Treatment < span className =\"text-destructive\">*</span>
                  </Label >
    <p className=\"text-sm text-muted-foreground mt-2\">
                    I consent to receive home healthcare services from CareSync and its affiliated
caregivers.I understand that my care will be provided according to my care plan
                    and that I have the right to refuse treatment at any time.
                  </p >
                </div >
              </div >
            </div >

    <Separator />

{/* Privacy Practices Acknowledgment */ }
<div className=\"space-y-3\">
    < div className =\"flex items-start space-x-3\">
        < Checkbox
id =\"privacy-acknowledgment\"
checked = { consents.privacyPracticesAcknowledgment }
onCheckedChange = {(checked) =>
setConsents({ ...consents, privacyPracticesAcknowledgment: checked as boolean })
                  }
aria - required=\"true\"
    />
    <div className=\"flex-1\">
        < Label
htmlFor =\"privacy-acknowledgment\"
className =\"text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70\"
    >
    HIPAA Privacy Practices Acknowledgment < span className =\"text-destructive\">*</span>
                  </Label >
    <p className=\"text-sm text-muted-foreground mt-2\">
                    I acknowledge that I have received and reviewed the Notice of Privacy Practices,
    which describes how my health information may be used and disclosed, and how I can
                    access my health information.I understand my rights regarding my protected health
information(PHI).
                  </p >
                </div >
              </div >
            </div >

    <Separator />

{/* Data Sharing Consent */ }
<div className=\"space-y-3\">
    < div className =\"flex items-start space-x-3\">
        < Checkbox
id =\"data-sharing\"
checked = { consents.dataSharing }
onCheckedChange = {(checked) =>
setConsents({ ...consents, dataSharing: checked as boolean })
                  }
                />
    < div className =\"flex-1\">
        < Label
htmlFor =\"data-sharing\"
className =\"text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70\"
    >
    Consent for Information Sharing(Optional)
                  </Label >
    <p className=\"text-sm text-muted-foreground mt-2\">
                    I consent to share my health information with family members, caregivers, and
                    other individuals involved in my care.I understand I can revoke this consent
                    at any time by notifying CareSync in writing.
                  </p >
                </div >
              </div >
            </div >

    <Separator />

{/* Electronic Communication */ }
<div className=\"space-y-3\">
    < div className =\"flex items-start space-x-3\">
        < Checkbox
id =\"electronic-communication\"
checked = { consents.electronicCommunication }
onCheckedChange = {(checked) =>
setConsents({ ...consents, electronicCommunication: checked as boolean })
                  }
                />
    < div className =\"flex-1\">
        < Label
htmlFor =\"electronic-communication\"
className =\"text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70\"
    >
    Electronic Communication Consent(Optional)
                  </Label >
    <p className=\"text-sm text-muted-foreground mt-2\">
                    I consent to receive appointment reminders, care updates, and other health - related
                    communications via email, text message, or phone.I understand that electronic
                    communications may not be secure and there is a risk of unauthorized access.
                  </p >
                </div >
              </div >
            </div >

    <Separator />

{/* Signature */ }
<div className=\"space-y-3\">
    < Label htmlFor =\"signature\">
                Patient Signature < span className =\"text-destructive\">*</span>
              </Label >
    <input
        id=\"signature\"
type =\"text\"
placeholder =\"Type your full name to sign\"
value = { signature }
onChange = {(e) => setSignature(e.target.value)}
className =\"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50\"
required
aria - required=\"true\"
    />
    <p className=\"text-xs text-muted-foreground\">
                By typing your name, you are providing your electronic signature and agreeing to the
                terms above.Date: { new Date().toLocaleDateString() }
              </p >
            </div >

    {/* Rights Notice */ }
    < Alert >
    <CheckCircle2 className=\"h-4 w-4\" />
        < AlertDescription >
        <strong>Your Rights:</strong> You have the right to revoke any of these consents at
                any time by providing written notice to CareSync.Revocation will not affect any
                actions taken before we receive your revocation.
              </AlertDescription >
            </Alert >
          </div >
        </ScrollArea >
      </CardContent >

    <CardFooter className=\"flex justify-between\">
{
    onCancel && (
        <Button variant=\"outline\" onClick={onCancel}>
    Cancel
          </Button >
        )
}
<Button
    onClick={handleSubmit}
    disabled={!allRequiredConsentsGiven || !signature.trim()}
    className=\"ml-auto\"
        >
        Submit Consent
        </Button >
      </CardFooter >
    </Card >
  );
}
