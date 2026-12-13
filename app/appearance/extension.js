// SPDX-License-Identifier: GPL-3.0-or-later
import Gio from 'gi://Gio';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

export default class MightyAppearance extends Extension {
    enable() {
        this._settings = new Gio.Settings({schema_id: 'org.gnome.desktop.interface'});
        this._changed = this._settings.connect('changed::color-scheme', () => this._sync());
        this._themeChanged = this._settings.connect('changed::gtk-theme', () => this._sync());
        this._sync();
    }

    _sync() {
        // Respect explicitly selected third-party GTK themes.
        const theme = this._settings.get_string('gtk-theme');
        if (!['Adwaita', 'Adwaita-dark'].includes(theme))
            return;
        const dark = this._settings.get_string('color-scheme') === 'prefer-dark';
        const expected = dark ? 'Adwaita-dark' : 'Adwaita';
        if (theme !== expected)
            this._settings.set_string('gtk-theme', expected);
    }

    disable() {
        if (this._changed)
            this._settings.disconnect(this._changed);
        if (this._themeChanged)
            this._settings.disconnect(this._themeChanged);
        this._changed = 0;
        this._themeChanged = 0;
        this._settings = null;
    }
}
