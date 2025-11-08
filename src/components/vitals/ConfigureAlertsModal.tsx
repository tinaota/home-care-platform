import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

interface ConfigureAlertsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ConfigureAlertsModal({ open, onClose }: ConfigureAlertsModalProps) {
  const [thresholds, setThresholds] = useState({
    bpCriticalHigh: { systolic: 180, diastolic: 110 },
    bpHigh: { systolic: 140, diastolic: 90 },
    bpLow: { systolic: 90, diastolic: 60 },
    hrCriticalHigh: 120,
    hrHigh: 100,
    hrLow: 50,
    tempHigh: 100.4,
    tempLow: 96.0,
    spo2CriticalLow: 88,
    spo2Low: 90,
  });

  const [notifications, setNotifications] = useState({
    emailCritical: true,
    smsCritical: false,
    inApp: true,
  });

  const [autoAlerts, setAutoAlerts] = useState({
    noRecording: true,
    noRecordingDays: 7,
    changePercent: true,
    changePercentValue: 20,
    consecutiveAbnormal: true,
    consecutiveCount: 2,
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[600px] max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>Configure Alert Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Global Thresholds */}
          <div>
            <h3 className="font-semibold mb-4">Global Thresholds</h3>
            
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Blood Pressure (mmHg)</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Critical High</Label>
                    <div className="flex gap-1 mt-1">
                      <Input
                        type="number"
                        value={thresholds.bpCriticalHigh.systolic}
                        onChange={(e) => setThresholds({
                          ...thresholds,
                          bpCriticalHigh: { ...thresholds.bpCriticalHigh, systolic: Number(e.target.value) }
                        })}
                        className="h-8"
                      />
                      <span className="self-center">/</span>
                      <Input
                        type="number"
                        value={thresholds.bpCriticalHigh.diastolic}
                        onChange={(e) => setThresholds({
                          ...thresholds,
                          bpCriticalHigh: { ...thresholds.bpCriticalHigh, diastolic: Number(e.target.value) }
                        })}
                        className="h-8"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">High</Label>
                    <div className="flex gap-1 mt-1">
                      <Input
                        type="number"
                        value={thresholds.bpHigh.systolic}
                        onChange={(e) => setThresholds({
                          ...thresholds,
                          bpHigh: { ...thresholds.bpHigh, systolic: Number(e.target.value) }
                        })}
                        className="h-8"
                      />
                      <span className="self-center">/</span>
                      <Input
                        type="number"
                        value={thresholds.bpHigh.diastolic}
                        onChange={(e) => setThresholds({
                          ...thresholds,
                          bpHigh: { ...thresholds.bpHigh, diastolic: Number(e.target.value) }
                        })}
                        className="h-8"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Low</Label>
                    <div className="flex gap-1 mt-1">
                      <Input
                        type="number"
                        value={thresholds.bpLow.systolic}
                        onChange={(e) => setThresholds({
                          ...thresholds,
                          bpLow: { ...thresholds.bpLow, systolic: Number(e.target.value) }
                        })}
                        className="h-8"
                      />
                      <span className="self-center">/</span>
                      <Input
                        type="number"
                        value={thresholds.bpLow.diastolic}
                        onChange={(e) => setThresholds({
                          ...thresholds,
                          bpLow: { ...thresholds.bpLow, diastolic: Number(e.target.value) }
                        })}
                        className="h-8"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Heart Rate (bpm)</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Critical High</Label>
                    <Input
                      type="number"
                      value={thresholds.hrCriticalHigh}
                      onChange={(e) => setThresholds({ ...thresholds, hrCriticalHigh: Number(e.target.value) })}
                      className="h-8 mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">High</Label>
                    <Input
                      type="number"
                      value={thresholds.hrHigh}
                      onChange={(e) => setThresholds({ ...thresholds, hrHigh: Number(e.target.value) })}
                      className="h-8 mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Low</Label>
                    <Input
                      type="number"
                      value={thresholds.hrLow}
                      onChange={(e) => setThresholds({ ...thresholds, hrLow: Number(e.target.value) })}
                      className="h-8 mt-1"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Temperature (°F)</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">High</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={thresholds.tempHigh}
                      onChange={(e) => setThresholds({ ...thresholds, tempHigh: Number(e.target.value) })}
                      className="h-8 mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Low</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={thresholds.tempLow}
                      onChange={(e) => setThresholds({ ...thresholds, tempLow: Number(e.target.value) })}
                      className="h-8 mt-1"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Oxygen Saturation (%)</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Critical Low</Label>
                    <Input
                      type="number"
                      value={thresholds.spo2CriticalLow}
                      onChange={(e) => setThresholds({ ...thresholds, spo2CriticalLow: Number(e.target.value) })}
                      className="h-8 mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Low</Label>
                    <Input
                      type="number"
                      value={thresholds.spo2Low}
                      onChange={(e) => setThresholds({ ...thresholds, spo2Low: Number(e.target.value) })}
                      className="h-8 mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Notification Settings */}
          <div>
            <h3 className="font-semibold mb-4">Notification Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="emailCritical"
                  checked={notifications.emailCritical}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, emailCritical: !!checked })}
                />
                <Label htmlFor="emailCritical" className="text-sm font-normal">
                  Send email alerts for critical vitals
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="smsCritical"
                  checked={notifications.smsCritical}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, smsCritical: !!checked })}
                />
                <Label htmlFor="smsCritical" className="text-sm font-normal">
                  Send SMS alerts for critical vitals
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="inApp"
                  checked={notifications.inApp}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, inApp: !!checked })}
                  disabled
                />
                <Label htmlFor="inApp" className="text-sm font-normal text-muted-foreground">
                  Send in-app notifications (always on)
                </Label>
              </div>
            </div>
          </div>

          <Separator />

          {/* Auto-Alert Rules */}
          <div>
            <h3 className="font-semibold mb-4">Auto-Alert Rules</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="noRecording"
                  checked={autoAlerts.noRecording}
                  onCheckedChange={(checked) => setAutoAlerts({ ...autoAlerts, noRecording: !!checked })}
                />
                <Label htmlFor="noRecording" className="text-sm font-normal">
                  Alert if no vitals recorded for patient in
                </Label>
                <Input
                  type="number"
                  value={autoAlerts.noRecordingDays}
                  onChange={(e) => setAutoAlerts({ ...autoAlerts, noRecordingDays: Number(e.target.value) })}
                  className="h-8 w-16"
                />
                <span className="text-sm">days</span>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="changePercent"
                  checked={autoAlerts.changePercent}
                  onCheckedChange={(checked) => setAutoAlerts({ ...autoAlerts, changePercent: !!checked })}
                />
                <Label htmlFor="changePercent" className="text-sm font-normal">
                  Alert if vital changes by &gt;
                </Label>
                <Input
                  type="number"
                  value={autoAlerts.changePercentValue}
                  onChange={(e) => setAutoAlerts({ ...autoAlerts, changePercentValue: Number(e.target.value) })}
                  className="h-8 w-16"
                />
                <span className="text-sm">% from previous reading</span>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="consecutiveAbnormal"
                  checked={autoAlerts.consecutiveAbnormal}
                  onCheckedChange={(checked) => setAutoAlerts({ ...autoAlerts, consecutiveAbnormal: !!checked })}
                />
                <Label htmlFor="consecutiveAbnormal" className="text-sm font-normal">
                  Alert for consecutive abnormal readings (
                </Label>
                <Input
                  type="number"
                  value={autoAlerts.consecutiveCount}
                  onChange={(e) => setAutoAlerts({ ...autoAlerts, consecutiveCount: Number(e.target.value) })}
                  className="h-8 w-16"
                />
                <span className="text-sm">or more)</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Reset to Defaults
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onClose}>
            Save Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
