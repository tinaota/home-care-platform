import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Shield, Lock, Eye, FileText, Bell, Users } from 'lucide-react';

/**
 * HIPAA Privacy Notice Component
 * §164.520 - Notice of Privacy Practices
 * 
 * Required elements for HIPAA compliance
 */
export function PrivacyNotice() {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Shield className="h-6 w-6 text-primary" />
                    <CardTitle>HIPAA Privacy Notice</CardTitle>
                </div>
                <CardDescription>
                    Notice of Privacy Practices - Your Rights and Our Responsibilities
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                    <div className="space-y-6">
                        {/* Header */}
                        <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                                <strong>Effective Date:</strong> {new Date().toLocaleDateString()}
                            </p>
                            <p className="text-sm">
                                This notice describes how medical information about you may be used and disclosed
                                and how you can get access to this information. Please review it carefully.
                            </p>
                        </div>

                        <Separator />

                        {/* Your Rights */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Lock className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">Your Rights</h3>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                You have the right to:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-sm ml-4">
                                <li>Get a copy of your health and claims records</li>
                                <li>Correct your health and claims records</li>
                                <li>Request confidential communication</li>
                                <li>Ask us to limit the information we share</li>
                                <li>Get a list of those with whom we've shared your information</li>
                                <li>Get a copy of this privacy notice</li>
                                <li>Choose someone to act for you</li>
                                <li>File a complaint if you believe your privacy rights have been violated</li>
                            </ul>
                        </div>

                        <Separator />

                        {/* Your Choices */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Eye className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">Your Choices</h3>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                You have choices about how we use and share your information:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-sm ml-4">
                                <li>Share information with your family, close friends, or others involved in your care</li>
                                <li>Share information in a disaster relief situation</li>
                            </ul>
                            <p className="text-sm text-muted-foreground mt-2">
                                If you have a clear preference for how we share your information in these situations,
                                talk to us. Tell us what you want us to do, and we will follow your instructions.
                            </p>
                        </div>

                        <Separator />

                        {/* Our Uses and Disclosures */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">Our Uses and Disclosures</h3>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium text-sm">We may use and share your information for:</h4>
                                    <ul className="list-disc list-inside space-y-1 text-sm ml-4 mt-2">
                                        <li><strong>Treatment:</strong> To provide, coordinate, or manage your health care</li>
                                        <li><strong>Payment:</strong> To bill and receive payment for services</li>
                                        <li><strong>Health Care Operations:</strong> To run our organization and improve care</li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-medium text-sm">We may also share your information for:</h4>
                                    <ul className="list-disc list-inside space-y-1 text-sm ml-4 mt-2">
                                        <li>Public health and safety issues</li>
                                        <li>Research (with your authorization)</li>
                                        <li>Compliance with the law</li>
                                        <li>Workers' compensation claims</li>
                                        <li>Law enforcement purposes</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Our Responsibilities */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Users className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">Our Responsibilities</h3>
                            </div>
                            <ul className="list-disc list-inside space-y-2 text-sm ml-4">
                                <li>We are required by law to maintain the privacy and security of your protected health information</li>
                                <li>We will let you know promptly if a breach occurs that may have compromised the privacy or security of your information</li>
                                <li>We must follow the duties and privacy practices described in this notice and give you a copy of it</li>
                                <li>We will not use or share your information other than as described here unless you tell us we can in writing</li>
                                <li>You can change your mind at any time by letting us know in writing</li>
                            </ul>
                        </div>

                        <Separator />

                        {/* Breach Notification */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Bell className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">Breach Notification</h3>
                            </div>
                            <p className="text-sm">
                                In the case of a breach of unsecured protected health information, we will notify you
                                as required by law. We will provide notification without unreasonable delay and in no
                                case later than 60 days following discovery of the breach.
                            </p>
                        </div>

                        <Separator />

                        {/* Changes to Privacy Notice */}
                        <div className="space-y-3">
                            <h3 className="text-lg font-semibold">Changes to This Notice</h3>
                            <p className="text-sm">
                                We can change the terms of this notice, and the changes will apply to all information
                                we have about you. The new notice will be available upon request and on our website.
                            </p>
                        </div>

                        <Separator />

                        {/* Contact Information */}
                        <div className="space-y-3">
                            <h3 className="text-lg font-semibold">Questions or Complaints</h3>
                            <p className="text-sm">
                                If you have questions about this notice or believe your privacy rights have been violated,
                                you may:
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm ml-4">
                                <li>Contact our Privacy Officer</li>
                                <li>File a complaint with the U.S. Department of Health and Human Services Office for Civil Rights</li>
                            </ul>
                            <p className="text-sm text-muted-foreground mt-2">
                                We will not retaliate against you for filing a complaint.
                            </p>
                        </div>

                        {/* Acknowledgment */}
                        <div className="bg-muted p-4 rounded-lg mt-6">
                            <p className="text-sm font-medium">
                                By using this platform, you acknowledge that you have received and reviewed this
                                HIPAA Privacy Notice.
                            </p>
                        </div>
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
