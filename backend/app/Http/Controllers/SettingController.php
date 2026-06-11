<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Setting;
use App\Models\SocialLink;
use Illuminate\Support\Facades\Validator;

class SettingController extends Controller
{
    /**
     * Get all public settings grouped
     */
    public function index()
    {
        $settings = Setting::all()->groupBy('group');
        $socialLinks = SocialLink::where('is_active', true)->get();

        $formattedSettings = [];
        foreach ($settings as $group => $items) {
            $formattedSettings[$group] = $items->pluck('value', 'key');
        }

        return response()->json([
            'status' => 'success',
            'settings' => $formattedSettings,
            'social_links' => $socialLinks
        ]);
    }

    /**
     * Update settings (Admin only)
     */
    public function update(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'nullable|string',
            'settings.*.group' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        foreach ($request->settings as $item) {
            Setting::setValue($item['key'], $item['value'], $item['group']);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Settings updated successfully.'
        ]);
    }

    /**
     * Update social links (Admin only)
     */
    public function updateSocialLinks(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'links' => 'required|array',
            'links.*.platform' => 'required|string',
            'links.*.url' => 'required|url',
            'links.*.is_active' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        foreach ($request->links as $item) {
            SocialLink::updateOrCreate(
                ['platform' => $item['platform']],
                ['url' => $item['url'], 'is_active' => $item['is_active']]
            );
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Social links updated successfully.'
        ]);
    }
}
